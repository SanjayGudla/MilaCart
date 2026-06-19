# Product Resolution

**Resolution** is the process of turning a pasted product URL into structured metadata (title, image, price).

## Two phases

| Phase | Method | Network? | Output |
|-------|--------|----------|--------|
| **Parse** | `adapter.parse(url)` | No | `ParsedProduct` |
| **Resolve** | `adapter.resolve(url, ctx?)` | Yes (optional) | `ResolvedProduct` |

### ParsedProduct

```typescript
interface ParsedProduct {
  storeId: string;
  canonicalUrl: string;
  externalProductId?: string;
}
```

Identity only — no title or image.

### ResolvedProduct

```typescript
interface ResolvedProduct {
  storeId: string;
  canonicalUrl: string;
  externalProductId?: string;
  title: string;
  imageUrl?: string;
  priceAmount?: number;
  priceCurrency?: string;
}
```

Full metadata for display.

## URL pipeline (inside adapters)

Before parsing, adapters run URLs through a **handler pipeline**:

```mermaid
graph LR
  Input["Input URL"] --> Expand{"Expander<br/>matches?"}
  Expand -->|Yes| Expanded["Expanded URL"]
  Expand -->|No| Input2["Original URL"]
  Expanded --> Parser["Sync parser"]
  Input2 --> Parser
  Parser --> Parsed["ParsedProduct"]
  Parsed --> Enricher["Enricher"]
  Enricher --> Resolved["ResolvedProduct"]
```

- **Expanders** — follow redirects (Amazon `amzn.in` short links)
- **Parsers** — extract product ID synchronously

See [URL handlers](../plugin-system/url-handlers.md).

## ResolveContext

The API injects a generic HTML fetcher:

```typescript
interface ResolveContext {
  fetchHtml?: (url: string) => Promise<string>;
}
```

Defined in `packages/core/src/types/product.ts`. Implemented in `apps/api/src/services/resolver.ts` with a desktop Chrome User-Agent and 10s timeout.

Adapters may also use their own fetchers with store-specific headers.

## Best-effort enrichment

If scraping fails, adapters return **placeholder titles**:

```
Amazon product B0GPLCBRQC
Flipkart product SHIHKJD6ARHEZGKQ
Myntra product 21456060
```

The refresh endpoint uses [merge logic](../api/services.md#merge-resolved) to avoid overwriting a good title with a placeholder.

## Placeholder detection

```typescript
// apps/api/src/services/merge-resolved.ts
/^(Amazon|Flipkart|Myntra) product /i
```

## India-specific defaults

- Amazon canonical URLs → `amazon.in`
- Default currency → `INR`
- Price formatting → `en-IN` locale in web app
