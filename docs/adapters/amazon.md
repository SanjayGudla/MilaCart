# Amazon Adapter

**Package:** `@milacart/adapter-amazon`  
**Plugin ID:** `amazon`  
**Source:** `packages/adapters/amazon/src/`

## Domains

`amazon.in`, `amazon.com`, `amzn.in`, `amzn.to`, `a.co`

## Config

```typescript
interface AmazonPluginConfig {
  affiliateTag?: string;  // e.g. "yourtag-21"
}
```

## URL handlers

### `amazon.share-short-url` (Async expander)

Handles mobile share links: `amzn.in`, `amzn.to`, `a.co`

**Expansion strategy:**

1. `GET` with mobile User-Agent, follow redirects
2. Fallback: parse `og:url` meta tag from response HTML
3. Fallback: regex ASIN extraction from HTML

### `amazon.standard-product-url` (Sync parser)

Handles standard product pages:

- `https://www.amazon.in/dp/{ASIN}`
- `https://www.amazon.in/gp/product/{ASIN}`

**ASIN extraction** (`asin.ts`):

- Path regex: `/dp/{ASIN}`, `/gp/product/{ASIN}`
- Canonical URL: `https://www.amazon.in/dp/{ASIN}`

## Enrichment (`enricher/metadata-enricher.ts`)

Fetches product HTML and extracts:

| Field | Sources (priority order) |
|-------|-------------------------|
| Title | `og:title`, JSON `title` |
| Image | `hiRes`, `large`, `data-a-dynamic-image` JSON — **not** `og:image` (generic share icon) |
| Price | `product:price:amount`, `priceAmount`, `apexPriceToPay` |

Default currency: **INR**

Placeholder on failure: `Amazon product {ASIN}`

## Outbound URL

```
https://www.amazon.in/dp/{ASIN}?tag={affiliateTag}
```

## Known issues

!!! warning "og:image is unreliable"
    Amazon's Open Graph image is often a generic share icon. The enricher specifically avoids `og:image` and parses product image JSON instead.

!!! warning "Cloud IP blocking"
    Amazon may block or captcha server-side fetches from cloud hosts (Render, etc.). Refresh may fail in production.

## Verified URLs

| Type | URL |
|------|-----|
| Standard | `https://www.amazon.in/dp/B0GPLCBRQC` |
| Short | `https://amzn.in/d/05UwdtqM` → ASIN `B0GPLCBRQC` |
