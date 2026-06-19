# ADR-006: Share Slug Instead of Cart ID

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

Users share carts via link. Cart internal IDs (cuids) are long and expose internal identifiers. We need short, shareable URLs that don't leak implementation details.

## Decision

Each cart has a `shareSlug` — 10-character nanoid (lowercase alphanumeric). Public URLs use `/share/{shareSlug}`, not `/share/{cartId}`.

Owner management still uses `/carts/{id}` with the internal cuid.

## Consequences

**Positive:**

- Short, clean share URLs
- Non-sequential — not guessable like auto-increment IDs
- Separates public read access from owner write access

**Negative:**

- Two identifiers per cart to manage
- Share slugs are not rotated — if leaked, cart is readable (acceptable for MVP)

## Related

- [Carts and sharing](../concepts/carts-and-sharing.md)
