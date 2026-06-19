# ADR-005: Affiliate Links via Server Redirect

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

MilaCart monetizes through affiliate programs. Affiliate tags must be injected into outbound purchase URLs, and click analytics are valuable for understanding usage.

## Decision

All **Buy** buttons link to `GET /r/{itemId}` on the API. The redirect route:

1. Loads the cart item
2. Calls `adapter.buildOutboundUrl()` with affiliate config
3. Records an `OutboundClick` in the database
4. Returns `302` to the store URL

Affiliate config lives in `adapters.config.json`, not client code.

## Consequences

**Positive:**

- Centralized affiliate tag management
- Click tracking for every outbound link
- Client cannot strip affiliate parameters

**Negative:**

- Extra redirect hop (minor latency)
- Buy links require API URL to be reachable (`NEXT_PUBLIC_API_URL`)
- Affiliate tags visible in redirect URLs (expected)

## Related

- [Affiliate redirects](../concepts/affiliate-redirects.md)
- [Adapters config](../configuration/adapters-config.md)
