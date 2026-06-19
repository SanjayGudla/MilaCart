# Myntra Adapter

**Package:** `@milacart/adapter-myntra`  
**Plugin ID:** `myntra`  
**Source:** `packages/adapters/myntra/src/`

## Domains

`myntra.com`, `www.myntra.com`

## Config

```typescript
interface MyntraPluginConfig {
  affiliateId?: string;
}
```

## URL handlers

### `myntra.seo-product-url` (Sync parser)

Full SEO paths (registered first for better canonical URLs):

```
https://www.myntra.com/{category}/{brand}/{slug}/{styleId}/buy
```

`canHandle` checks for numeric style ID before `/buy` suffix.

### `myntra.numeric-product-url` (Sync parser)

Minimal paths:

```
https://www.myntra.com/{styleId}/buy
```

!!! note "Numeric URLs may 404 on fetch"
    Identity can still be parsed, but HTML enrichment often fails. SEO URLs are preferred.

**Product ID** (`product-id.ts`):

- `extractProductId` — regex `/(\d+)(?:\/buy)?\/?$/i`
- `canonicalMyntraUrl` — preserves full SEO path when available
- `titleFromUrlSlug` — fallback from slug segment
- `normalizeMyntraImageUrl` — decodes escaped URLs in JSON

## Enrichment (`enricher/enrichment-pipeline.ts`)

Tries multiple fetch strategies in order:

1. Fetch **original input URL** HTML
2. Fetch **canonical URL** HTML
3. Use injected `ctx.fetchHtml` from API

**HTML parsing** (`metadata-from-html.ts`):

| Field | Sources |
|-------|---------|
| Title | `pdpData.name`, `og:title` |
| Image | `og:image`, `pdpData.images` |
| Price | `discounted`, `mrp` fields |

`isBlockedHtml()` detects maintenance/error pages.

## Outbound URL

```
{canonicalUrl}?utm_source={affiliateId}
```

## Known issues

!!! warning "Canonical URL stripping"
    Early versions stripped SEO paths to `/{id}/buy` which returned 404. Current code preserves the full SEO path in `canonicalMyntraUrl`.

!!! warning "Short links not supported"
    Myntra share short URLs not yet investigated.

## Verified URLs

```
https://www.myntra.com/innerwear-vests/zoiro/zoiro-men-striped-innerwear-tank-vests/21456060/buy
```
