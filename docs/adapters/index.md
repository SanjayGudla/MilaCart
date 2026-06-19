# Store Adapters

Each Indian e-commerce store is a self-contained adapter package under `packages/adapters/`.

## Adapter comparison

| | Amazon | Flipkart | Myntra |
|---|--------|----------|--------|
| **Package** | `@milacart/adapter-amazon` | `@milacart/adapter-flipkart` | `@milacart/adapter-myntra` |
| **Plugin ID** | `amazon` | `flipkart` | `myntra` |
| **Short URL expansion** | Yes (`amzn.in`) | No | No |
| **Primary enrichment** | HTML scrape | Rome API → HTML fallback | HTML scrape |
| **Affiliate param** | `tag` | `affid` | `utm_source` |
| **Product ID** | ASIN | `pid` | style ID |

## Shared internal layout

```
packages/adapters/{store}/src/
├── adapter.ts              StoreAdapterPlugin + create{Store}Plugin()
├── index.ts                Public exports
├── constants.ts            PLUGIN_ID, domains
├── handlers/
│   ├── *.handler.ts        One per URL shape
│   └── url-pipeline.ts     Registry + resolve function
├── enricher/
│   ├── enrichment-pipeline.ts
│   └── metadata-from-*.ts  Strategy implementations
├── fetcher.ts              HTTP with store-specific headers
└── product-id.ts           ID extraction + canonical URLs
```

## Enrichment strategy pattern

All adapters follow a **tiered enrichment** approach:

1. Extract what you can from the URL itself (slug titles, embedded price params)
2. Try the most reliable fetch method for that store
3. Fall back to alternative methods
4. Never fail hard — return placeholder title if all else fails

See [ADR-004](../decisions/004-best-effort-enrichment.md).

## Pages

- [Amazon](amazon.md)
- [Flipkart](flipkart.md)
- [Myntra](myntra.md)
- [Adding a new adapter](adding-new-adapter.md)
