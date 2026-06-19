# Store Adapter Interface

Every store is implemented as a `StoreAdapterPlugin` in `packages/core/src/plugin/types.ts`.

## Interface

```typescript
interface StoreAdapterPlugin {
  readonly meta: PluginMeta;

  canHandle(url: string): boolean;
  parse(url: string): ParsedProduct | null;
  resolve(url: string, ctx?: ResolveContext): Promise<ResolvedProduct>;
  buildOutboundUrl(productUrl: string, ctx?: AffiliateContext): OutboundLink;
}
```

## PluginMeta

```typescript
interface PluginMeta {
  id: string;           // e.g. "amazon"
  name: string;         // e.g. "Amazon India"
  version: string;      // semver string
  domains: readonly string[];  // hostnames for matching
}
```

## Method responsibilities

### `canHandle(url)`

Fast check used by `PluginRegistry.detect()`. Typically delegates to URL handler registry or checks domains via `hostnameMatches()`.

**Must not make network calls.**

### `parse(url)`

Synchronous identity extraction. Returns `ParsedProduct` or `null`.

Used when you need canonical URL / product ID without fetching metadata.

### `resolve(url, ctx?)`

Full enrichment pipeline:

1. URL normalization (expanders + parsers)
2. Metadata fetch (HTML scrape, store API, etc.)
3. Returns `ResolvedProduct` with title at minimum

**May make network calls.** Should not throw on scrape failure — return placeholder data instead.

### `buildOutboundUrl(productUrl, ctx?)`

Builds the purchase URL with optional affiliate parameters.

```typescript
interface OutboundLink {
  url: string;
  storeId: string;
  isAffiliate: boolean;
}
```

## PluginFactory

Adapters export a factory function:

```typescript
type PluginFactory = (
  config?: PluginConfig,
) => StoreAdapterPlugin | Promise<StoreAdapterPlugin>;
```

Convention:

```typescript
// packages/adapters/amazon/src/adapter.ts
export function createAmazonPlugin(config?: AmazonPluginConfig): StoreAdapterPlugin { ... }
export default createAmazonPlugin;
```

## Config types

Plugin config is `Record<string, unknown>` validated by Zod at load time. Each adapter defines its own typed config interface:

```typescript
export interface AmazonPluginConfig {
  affiliateTag?: string;
}
```

## Example: minimal adapter skeleton

```typescript
export function createExamplePlugin(config?: ExamplePluginConfig): StoreAdapterPlugin {
  return {
    meta: {
      id: "example",
      name: "Example Store",
      version: "0.0.1",
      domains: ["example.com"],
    },

    canHandle(url) {
      return hostnameMatches(url, ["example.com"]);
    },

    parse(url) {
      const resolution = resolveExampleUrl(url);
      return resolution?.parsed ?? null;
    },

    async resolve(url, ctx) {
      const { parsed } = resolveExampleUrl(url);
      if (!parsed) throw new Error(`Invalid URL: ${url}`);
      return enrichExampleProduct(parsed, ctx);
    },

    buildOutboundUrl(productUrl) {
      return { url: productUrl, storeId: "example", isAffiliate: false };
    },
  };
}
```
