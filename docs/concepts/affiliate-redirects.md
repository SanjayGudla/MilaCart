# Affiliate Redirects

MilaCart monetizes via **affiliate links** — when users click **Buy**, they pass through the API which injects tracking parameters before redirecting to the store.

## Why server-side redirect?

See [ADR-005](../decisions/005-affiliate-via-server-redirect.md).

| Benefit | Description |
|---------|-------------|
| Centralized tags | Affiliate IDs live in `adapters.config.json`, not client code |
| Click tracking | Every redirect creates an `OutboundClick` record |
| Consistent URLs | Adapters build outbound URLs with correct store-specific params |

## Flow

```mermaid
sequenceDiagram
  participant User
  participant Web
  participant API
  participant DB
  participant Store

  User->>Web: Click Buy
  Web->>API: GET /r/{itemId}
  API->>DB: Load CartItem
  API->>API: adapter.buildOutboundUrl(productUrl)
  API->>DB: INSERT OutboundClick
  API-->>User: 302 Location: store URL
  User->>Store: Lands on product page
```

## Buy button href

Both owner and shared views use:

```typescript
// apps/web — share page example
href={`${apiUrl}/r/${item.id}`}
```

`apiUrl` = `NEXT_PUBLIC_API_URL` (must point to the API host in production).

## Adapter outbound URL formats

| Store | Parameter | Config key |
|-------|-----------|------------|
| Amazon | `?tag={affiliateTag}` | `plugins.amazon.config.affiliateTag` |
| Flipkart | `?affid={affiliateId}` | `plugins.flipkart.config.affiliateId` |
| Myntra | `?utm_source={affiliateId}` | `plugins.myntra.config.affiliateId` |

When affiliate config is empty, outbound URLs are the canonical product URL without tracking.

## OutboundClick model

Every redirect is logged:

| Field | Purpose |
|-------|---------|
| `cartItemId` | Which item was clicked |
| `cartId` | Which cart |
| `storeId` | Which store |
| `targetUrl` | Final redirect URL |
| `createdAt` | Timestamp |

Useful for future analytics dashboards.

## Disclosure

The shared cart page (`/share/[slug]`) shows:

> Some links may be affiliate links. MilaCart may earn a commission if you buy through them.

## Configuration

Affiliate tags are in `apps/api/adapters.config.json` — versioned with deploy, not runtime secrets. See [Adapters config](../configuration/adapters-config.md).
