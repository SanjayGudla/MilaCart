# ADR-003: URL Handler Pipeline

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

A single store can have multiple URL shapes. Amazon has full `/dp/ASIN` URLs and short `amzn.in` links that require redirect expansion before parsing. Flipkart has SEO paths and minimal `?pid=` URLs.

## Decision

Introduce `ProductUrlHandlerRegistry` with two handler types:

1. **Async expanders** — follow redirects, return expanded URL
2. **Sync parsers** — extract product identity from URL

`normalizeProductUrl()` runs expanders first, then parsers. Each handler is a separate file with a stable `id` for debugging.

Handler registration order matters — specific handlers before generic ones.

## Consequences

**Positive:**

- One file per URL shape — easy to test and extend
- `handlerId` in resolution results aids debugging
- Amazon short links work without special-casing in the adapter

**Negative:**

- Handler order is significant — must be documented per adapter
- Adapter authors need to understand expander vs parser distinction

## Related

- [URL handlers](../plugin-system/url-handlers.md)
- [Amazon adapter](../adapters/amazon.md)
