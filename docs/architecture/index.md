# Architecture

This section describes how MilaCart is structured at the system level.

## Documents in this section

| Page | Description |
|------|-------------|
| [System overview](system-overview.md) | High-level components and responsibilities |
| [Monorepo](monorepo.md) | Workspace layout, Turbo, package boundaries |
| [Data flow](data-flow.md) | End-to-end flows: add item, share, buy |

## Design principles

1. **Plugins, not conditionals** — Store logic lives in adapter packages, not `if (amazon)` branches in the API.
2. **Parse vs resolve** — URL identity is extracted synchronously; metadata enrichment is async and best-effort.
3. **Planning layer** — MilaCart never processes payments. Buy buttons redirect to the original store.
4. **India-first** — Canonical URLs default to `.in` domains; currency defaults to INR.
5. **Best-effort enrichment** — A blocked scrape should not prevent adding an item to a cart.

## Related

- [Architecture decisions](../decisions/index.md) — ADRs explaining *why*
- [Plugin system](../plugin-system/index.md) — Extensibility model
