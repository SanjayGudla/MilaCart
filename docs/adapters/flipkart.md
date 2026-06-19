# Flipkart Adapter

**Package:** `@milacart/adapter-flipkart`  
**Plugin ID:** `flipkart`  
**Source:** `packages/adapters/flipkart/src/`

## Domains

`flipkart.com`, `www.flipkart.com`

## Config

```typescript
interface FlipkartPluginConfig {
  affiliateId?: string;
}
```

## URL handlers

### `flipkart.standard-product-url` (Sync parser)

SEO product URLs:

```
https://www.flipkart.com/{slug}/p/itm{...}?pid={PID}
```

### `flipkart.query-pid-url` (Sync parser)

Minimal URLs with only query param:

```
https://www.flipkart.com/product?pid={PID}
```

**Product ID** (`product-id.ts`):

- `extractPid` — from `?pid=` query or `/p/itm...` path segment
- `canonicalFlipkartUrl(url, pid)`
- `titleFromUrlSlug` — humanizes URL slug as fallback title
- `priceFromUrlCtx` — decodes base64 `ctx` query param for embedded price

## Enrichment pipeline

Tiered strategy in `enricher/enrichment-pipeline.ts`:

```mermaid
graph TD
  URL["Input URL"] --> Slug["Slug title + ctx price"]
  Slug --> Rome["Rome API"]
  Rome -->|success| Done["ResolvedProduct"]
  Rome -->|fail| HTML["HTML fallback"]
  HTML -->|blocked| Placeholder["Placeholder title"]
  HTML -->|success| Done
```

### Tier 1: URL-derived data

Extract title from URL slug and price from `ctx` param — no network required.

### Tier 2: Rome API (`metadata-from-rome.ts`)

```
POST https://2.rome.api.flipkart.com/api/4/page/fetch
```

Primary enrichment method. More reliable than HTML scraping.

!!! warning "Undocumented API"
    Flipkart's Rome API is not a public contract. It may change without notice. See risks in code comments.

### Tier 3: HTML fallback (`metadata-from-html.ts`)

Uses `facebookexternalhit` User-Agent to bypass some bot blocks.

Sources: `og:title`, `og:image`, JSON-LD, embedded page JSON.

`isBlockedHtml()` detects reCAPTCHA pages and short responses.

## Fetcher (`fetcher.ts`)

Separate headers for Rome API vs HTML fallback requests.

## Outbound URL

```
{canonicalUrl}?affid={affiliateId}
```

## Known issues

!!! warning "Server HTML often blocked"
    Direct server fetches frequently return 403/captcha. Rome API is the primary path for this reason.

!!! warning "Short links not supported"
    Flipkart share short URLs have no handler yet. Users must paste full product URLs.

## Verified URLs

Full SEO URL with `pid` query parameter (tested during development).
