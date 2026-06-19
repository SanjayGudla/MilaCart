# ADR-001: Plugin-Based Store Adapters

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

MilaCart supports multiple Indian e-commerce stores (Amazon, Flipkart, Myntra) with different URL formats, enrichment strategies, and affiliate parameters. Hard-coding store logic in the API would create a growing `if/else` chain and make adding stores risky.

## Decision

Each store is an independent npm workspace package implementing `StoreAdapterPlugin`. The API loads plugins via `PluginLoader` + `PluginRegistry` from `@milacart/core`.

Configuration in `adapters.config.json` controls enable/disable and per-store settings.

## Consequences

**Positive:**

- New stores added without modifying API route code
- Store logic is testable in isolation
- Clear package boundaries in the monorepo

**Negative:**

- Static factory registration still required in `setup.ts` (until dynamic import is fully adopted)
- Each adapter must be a workspace dependency of the API
- Build order: core → adapters → api

## Related

- [Plugin system](../plugin-system/index.md)
- [Adding a new adapter](../adapters/adding-new-adapter.md)
