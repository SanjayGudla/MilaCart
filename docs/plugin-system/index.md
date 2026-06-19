# Plugin System

MilaCart extends to new e-commerce stores via a **plugin architecture** — no core code changes required.

## Overview

```mermaid
graph TB
  Config["adapters.config.json"] --> Loader["PluginLoader"]
  Factories["Static factories<br/>setup.ts"] --> Loader
  Loader --> Registry["PluginRegistry"]
  Registry --> A1["adapter-amazon"]
  Registry --> A2["adapter-flipkart"]
  Registry --> A3["adapter-myntra"]
```

## Documents

| Page | Topic |
|------|-------|
| [Store adapter interface](store-adapter-interface.md) | `StoreAdapterPlugin` contract |
| [URL handlers](url-handlers.md) | Expanders, parsers, pipeline |
| [Registry and loader](registry-and-loader.md) | Runtime plugin management |

## ADRs

- [ADR-001: Plugin-based adapters](../decisions/001-plugin-based-adapters.md)
- [ADR-002: Sync parse vs async resolve](../decisions/002-sync-parse-async-resolve.md)
- [ADR-003: URL handler pipeline](../decisions/003-url-handler-pipeline.md)

## Quick start: add a store

See [Adding a new adapter](../adapters/adding-new-adapter.md).
