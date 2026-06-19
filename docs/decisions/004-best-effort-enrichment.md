# ADR-004: Best-Effort Enrichment

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

E-commerce sites aggressively block server-side scraping (captcha, 403, bot detection). Cloud hosting IPs (Render, Vercel) are especially likely to be blocked. Users should still be able to add products to carts even when enrichment fails.

## Decision

Adapters never throw on enrichment failure. They return placeholder titles (`Amazon product {ASIN}`) and optional fields as `undefined`.

On refresh, `merge-resolved.ts` prevents overwriting good existing data with placeholders:

- `pickTitle()` — keep existing title if new one is placeholder
- `pickOptional()` — prefer resolved, fall back to existing

Flipkart uses a tiered strategy: Rome API → HTML fallback → URL-derived slug title.

## Consequences

**Positive:**

- Carts always work — paste URL, get an item
- Refresh is safe — won't destroy good metadata
- Realistic for MVP with free cloud hosting

**Negative:**

- Users may see generic titles until manual refresh succeeds
- Stale prices/images may persist if refresh partially fails
- Flipkart Rome API is undocumented and may break

## Related

- [merge-resolved service](../api/services.md#merge-resolved)
- [Flipkart adapter](../adapters/flipkart.md)
