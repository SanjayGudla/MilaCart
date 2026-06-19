# System Overview

## Component diagram

```mermaid
graph TB
  subgraph Client
    Browser["Browser"]
    PWA["Installed PWA"]
  end

  subgraph Vercel["Web — Next.js"]
    Pages["App Router pages"]
    APIClient["lib/api.ts"]
  end

  subgraph Render["API — Fastify"]
    Routes["Routes"]
    Registry["PluginRegistry"]
    Prisma["Prisma ORM"]
  end

  subgraph Adapters["Store Adapters"]
    Amazon["adapter-amazon"]
    Flipkart["adapter-flipkart"]
    Myntra["adapter-myntra"]
  end

  subgraph External
    Stores["Amazon / Flipkart / Myntra"]
    Neon["PostgreSQL — Neon"]
  end

  Browser --> Pages
  PWA --> Pages
  Pages --> APIClient
  APIClient --> Routes
  Routes --> Registry
  Routes --> Prisma
  Registry --> Amazon
  Registry --> Flipkart
  Registry --> Myntra
  Amazon --> Stores
  Flipkart --> Stores
  Myntra --> Stores
  Prisma --> Neon
```

## Component responsibilities

| Component | Responsibility | Does NOT |
|-----------|----------------|----------|
| **Web** | Cart UI, share pages, PWA shell | Scrape stores, store data |
| **API** | CRUD, resolve URLs, affiliate redirects, click tracking | Render HTML for users |
| **Core** | Types, plugin contract, URL utilities | HTTP, database |
| **Adapters** | Store-specific URL parsing + enrichment | Know about carts or DB |
| **PostgreSQL** | Persist carts, items, click events | — |

## Plugin bootstrap (API startup)

On startup, `apps/api/src/plugins/setup.ts`:

1. Creates a `PluginLoader` with static factories for amazon, flipkart, myntra
2. Loads `adapters.config.json` (enable/disable, affiliate config)
3. Returns a `PluginRegistry` decorated onto the Fastify instance

```typescript
// apps/api/src/index.ts
const pluginRegistry = await createPluginRegistry(config.adapters);
app.decorate("pluginRegistry", pluginRegistry);
```

## Key boundaries

!!! info "Core has zero I/O"
    `@milacart/core` never fetches URLs or reads files. All network calls happen in adapters (with optional `fetchHtml` injected from the API).

!!! info "Adapters are stateless"
    Each adapter is instantiated once at startup. No per-request adapter state.

!!! warning "No authentication (MVP)"
    Anyone with a cart ID can manage it. Share slugs provide read-only public access. See [ADR-007](../decisions/007-no-auth-mvp.md).

## Technology choices

| Layer | Technology | ADR |
|-------|------------|-----|
| API framework | Fastify 5 | [ADR-010](../decisions/010-fastify-over-express.md) |
| ORM | Prisma 6 + PostgreSQL | [ADR-009](../decisions/009-postgresql-prisma.md) |
| Frontend | Next.js 15 App Router | — |
| Monorepo | pnpm + Turborepo | [Monorepo](monorepo.md) |
| Validation | Zod | — |
