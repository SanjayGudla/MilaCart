# URL Handlers

URL handlers solve a key problem: **one store, many URL shapes**.

Amazon alone has full `/dp/ASIN` URLs and short `amzn.in` share links. Each shape gets its own handler file.

## Types

Defined in `packages/core/src/plugin/url-handlers.ts`:

### ProductUrlHandler (base)

```typescript
interface ProductUrlHandler {
  readonly id: string;          // e.g. "amazon.share-short-url"
  readonly description: string;
  canHandle(url: string): boolean;
}
```

### SyncProductUrlParser

Adds synchronous parsing:

```typescript
interface SyncProductUrlParser extends ProductUrlHandler {
  tryParse(url: string): ParsedProduct | null;
}
```

### AsyncProductUrlExpander

Adds redirect expansion:

```typescript
interface AsyncProductUrlExpander extends ProductUrlHandler {
  expand(url: string): Promise<string>;
}
```

## ProductUrlHandlerRegistry

Handlers are registered **in order** — first match wins.

```typescript
const handlers = new ProductUrlHandlerRegistry([
  seoProductUrlHandler,      // try first
  numericProductUrlHandler,  // fallback
]);
```

Methods:

| Method | Returns |
|--------|---------|
| `detect(url)` | First handler where `canHandle` is true |
| `detectParser(url)` | First sync parser |
| `detectExpander(url)` | First async expander |

## normalizeProductUrl

Orchestrates the pipeline:

```typescript
async function normalizeProductUrl(
  registry: ProductUrlHandlerRegistry,
  inputUrl: string,
): Promise<ResolvedUrlPipelineResult>;
```

```typescript
interface ResolvedUrlPipelineResult {
  handlerId: string;
  inputUrl: string;
  workingUrl: string;
}
```

**Order:**

1. If an expander matches → `expand()` → use expanded URL as `workingUrl`
2. Else if a parser matches → `workingUrl` = original URL
3. Else → `handlerId: "unknown"`, `workingUrl` = original URL

## Per-adapter handler inventory

| Adapter | Handler ID | Type | URL shape |
|---------|-----------|------|-----------|
| Amazon | `amazon.share-short-url` | Expander | `amzn.in`, `amzn.to`, `a.co` |
| Amazon | `amazon.standard-product-url` | Parser | `/dp/{ASIN}`, `/gp/product/{ASIN}` |
| Flipkart | `flipkart.standard-product-url` | Parser | SEO `/p/` paths with `pid` |
| Flipkart | `flipkart.query-pid-url` | Parser | `/product?pid=` only |
| Myntra | `myntra.seo-product-url` | Parser | Full SEO path `.../buy` |
| Myntra | `myntra.numeric-product-url` | Parser | `/{styleId}/buy` only |

## File layout convention

```
packages/adapters/{store}/src/handlers/
├── standard-product-url.handler.ts
├── share-short-url.handler.ts   # if needed
└── url-pipeline.ts              # registry + resolve{Store}Url()
```

## Design rules

!!! warning "Handler order matters"
    Register specific handlers before generic ones. Myntra registers SEO before numeric. Amazon registers expander before parser.

!!! tip "One file per URL shape"
    Makes testing and debugging easier. Each handler is self-contained with `canHandle` + `tryParse` or `expand`.

See [ADR-003](../decisions/003-url-handler-pipeline.md).
