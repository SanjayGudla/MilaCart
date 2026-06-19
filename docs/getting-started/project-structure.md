# Project Structure

## Monorepo overview

MilaCart is a **pnpm workspace** orchestrated by **Turborepo**.

```
milacart/
├── apps/
│   ├── api/                 @milacart/api
│   └── web/                 @milacart/web
├── packages/
│   ├── core/                @milacart/core
│   ├── config/              @milacart/config
│   └── adapters/
│       ├── amazon/          @milacart/adapter-amazon
│       ├── flipkart/        @milacart/adapter-flipkart
│       └── myntra/          @milacart/adapter-myntra
├── deploy/                  Production configs
├── docs/                    This documentation
├── mkdocs.yml               Docs site config
├── turbo.json               Task pipeline
├── pnpm-workspace.yaml      Workspace definition
└── tsconfig.json            TypeScript project references
```

## Apps

### `apps/api` — `@milacart/api`

Fastify REST API. Owns persistence (Prisma), plugin bootstrap, and outbound redirect tracking.

```
apps/api/
├── src/
│   ├── index.ts             Server bootstrap
│   ├── config.ts            Env + adapters.config.json loader
│   ├── db.ts                Prisma client singleton
│   ├── plugins/setup.ts     Register adapter factories
│   ├── routes/              HTTP route handlers
│   └── services/            Business logic
├── prisma/
│   ├── schema.prisma        Database schema
│   └── migrations/          SQL migrations
└── adapters.config.json     Plugin enable/config
```

### `apps/web` — `@milacart/web`

Next.js 15 App Router frontend. Server components for data fetching; client components for forms and interactivity.

```
apps/web/
├── src/
│   ├── app/                 Pages (App Router)
│   ├── components/          Shared UI
│   └── lib/                 API client + utilities
└── public/
    └── manifest.webmanifest PWA manifest
```

## Packages

### `packages/core` — `@milacart/core`

Zero I/O shared library. Defines domain types, the plugin contract, URL handler abstractions, and the plugin registry/loader.

**No dependencies on adapters or apps.** Adapters depend on core; API depends on both.

### `packages/config` — `@milacart/config`

Shared TypeScript configs only (no runtime code):

| File | Used by |
|------|---------|
| `tsconfig.base.json` | All packages |
| `tsconfig.node.json` | API, core, adapters |
| `tsconfig.react.json` | Web app |
| `tsconfig.adapter.json` | Store adapters (includes DOM lib for `fetch`) |

### `packages/adapters/*` — `@milacart/adapter-{store}`

Independent plugins. Each follows the same internal layout:

```
src/
├── adapter.ts           StoreAdapterPlugin + factory
├── index.ts             Public exports
├── constants.ts         Plugin ID + domains
├── handlers/            URL shape handlers
├── enricher/            Metadata strategies
├── fetcher.ts           HTTP helpers
└── product-id.ts        ID extraction (or asin.ts for Amazon)
```

## Workspace configuration

`pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
  - "packages/adapters/*"
```

## Build order

Turbo `build` uses `dependsOn: ["^build"]` — dependencies build first:

```
core → adapters → api
core → web
```

## TypeScript project references

Root `tsconfig.json` references all packages for IDE cross-project resolution. Adapter `tsconfig.json` files reference `packages/core`.
