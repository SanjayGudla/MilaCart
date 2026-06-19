# ADR-002: Sync Parse vs Async Resolve

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

Product URLs need both identity extraction (ASIN, pid, style ID) and metadata enrichment (title, image, price). These have different performance and reliability characteristics.

## Decision

Split into two phases on `StoreAdapterPlugin`:

| Phase | Method | Network | Output |
|-------|--------|---------|--------|
| Parse | `parse(url)` | Never | `ParsedProduct` |
| Resolve | `resolve(url, ctx?)` | Optional | `ResolvedProduct` |

`parse()` is used for fast validation. `resolve()` runs the full pipeline including enrichment.

## Consequences

**Positive:**

- URL validation without network latency
- Clear separation for adapter authors
- Parse can be used independently in future features

**Negative:**

- Two methods to implement per adapter
- Mental overhead — authors must know which phase does what

## Related

- [Product resolution](../concepts/product-resolution.md)
- [Store adapter interface](../plugin-system/store-adapter-interface.md)
