# Adding a New Adapter

Step-by-step guide to add support for a new store (e.g. Meesho, Ajio, Nykaa).

## Checklist

- [ ] Create package `packages/adapters/{store}/`
- [ ] Implement `StoreAdapterPlugin` in `adapter.ts`
- [ ] Add URL handlers (one file per URL shape)
- [ ] Add enrichment pipeline
- [ ] Register factory in `apps/api/src/plugins/setup.ts`
- [ ] Add entry in `apps/api/adapters.config.json`
- [ ] Add to `pnpm-workspace.yaml` if needed (already covered by `packages/adapters/*`)
- [ ] Add TypeScript project reference in root `tsconfig.json`
- [ ] Document in `docs/adapters/{store}.md`
- [ ] Test with `POST /api/resolve`

## 1. Scaffold the package

```
packages/adapters/meesho/
├── package.json          # name: @milacart/adapter-meesho
├── tsconfig.json         # extends @milacart/config/tsconfig.adapter.json
└── src/
    ├── adapter.ts
    ├── index.ts
    ├── constants.ts
    ├── product-id.ts
    ├── fetcher.ts
    ├── handlers/
    │   ├── standard-product-url.handler.ts
    │   └── url-pipeline.ts
    └── enricher/
        ├── enrichment-pipeline.ts
        └── metadata-from-html.ts
```

### `package.json` template

```json
{
  "name": "@milacart/adapter-meesho",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "dev": "tsc -p tsconfig.json --watch",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "lint": "eslint src",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "@milacart/core": "workspace:*"
  },
  "devDependencies": {
    "@milacart/config": "workspace:*",
    "typescript": "^5.8.3"
  }
}
```

## 2. Define constants

```typescript
// constants.ts
export const PLUGIN_ID = "meesho" as const;
export const MEESHO_DOMAINS = ["meesho.com", "www.meesho.com"] as const;
```

## 3. Implement URL handlers

One handler per URL shape. See [URL handlers](../plugin-system/url-handlers.md).

```typescript
// handlers/standard-product-url.handler.ts
export const standardProductUrlHandler: SyncProductUrlParser = {
  id: "meesho.standard-product-url",
  description: "Standard Meesho product URLs",
  canHandle(url) { ... },
  tryParse(url) { ... },
};
```

Wire in `handlers/url-pipeline.ts`:

```typescript
export const meeshoUrlHandlers = new ProductUrlHandlerRegistry([
  standardProductUrlHandler,
]);
```

## 4. Implement enrichment

Follow the tiered pattern:

1. URL-derived fallbacks (slug title)
2. Primary fetch strategy (store API or HTML)
3. Fallback fetch strategy
4. Placeholder title — never throw

## 5. Wire the adapter

```typescript
// adapter.ts
export function createMeeshoPlugin(config?: MeeshoPluginConfig): StoreAdapterPlugin {
  return {
    meta: { id: PLUGIN_ID, name: "Meesho", version: "0.0.1", domains: [...] },
    canHandle: (url) => hostnameMatches(url, MEESHO_DOMAINS),
    parse: (url) => resolveMeeshoUrl(url)?.parsed ?? null,
    resolve: async (url, ctx) => { ... },
    buildOutboundUrl: (productUrl) => { ... },
  };
}
```

## 6. Register in API

```typescript
// apps/api/src/plugins/setup.ts
import createMeeshoPlugin from "@milacart/adapter-meesho";

loader.registerFactory("meesho", createMeeshoPlugin);
```

```json
// apps/api/adapters.config.json
{
  "meesho": {
    "enabled": true,
    "package": "@milacart/adapter-meesho",
    "config": { "affiliateId": "" }
  }
}
```

## 7. Add API dependency

```json
// apps/api/package.json
{
  "dependencies": {
    "@milacart/adapter-meesho": "workspace:*"
  }
}
```

## 8. Test

```bash
pnpm --filter @milacart/adapter-meesho build
curl -X POST http://localhost:3001/api/resolve \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.meesho.com/..."}'
```

## Design guidelines

!!! tip "Study existing adapters first"
    Amazon for expanders, Flipkart for API enrichment, Myntra for SEO URL canonicalization.

!!! tip "Never use og:image blindly"
    Verify the image is product-specific, not a generic share icon.

!!! tip "Test refresh, not just add"
    Cloud IPs may behave differently than localhost for scraping.

## Future: dynamic loading

The `package` field in config supports `import(packageName)` without code changes in `setup.ts` — once third-party adapters are published to npm.
