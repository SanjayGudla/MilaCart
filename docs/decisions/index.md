# Architecture Decision Records

ADRs document **significant architectural decisions** — the context, the decision, and the consequences. They are the permanent record of *why* MilaCart is built the way it is.

## Format

Each ADR follows this structure:

- **Status** — Proposed | Accepted | Deprecated | Superseded
- **Date** — When decided
- **Context** — What problem or constraint drove the decision
- **Decision** — What we chose
- **Consequences** — Trade-offs and follow-up implications

## Index

| ADR | Title | Status |
|-----|-------|--------|
| [001](001-plugin-based-adapters.md) | Plugin-based store adapters | Accepted |
| [002](002-sync-parse-async-resolve.md) | Sync parse vs async resolve | Accepted |
| [003](003-url-handler-pipeline.md) | URL handler pipeline (expanders + parsers) | Accepted |
| [004](004-best-effort-enrichment.md) | Best-effort enrichment with placeholder fallbacks | Accepted |
| [005](005-affiliate-via-server-redirect.md) | Affiliate links via server redirect | Accepted |
| [006](006-share-slug-not-cart-id.md) | Share slug instead of cart ID for public URLs | Accepted |
| [007](007-no-auth-mvp.md) | No authentication in MVP | Accepted |
| [008](008-split-deploy-vercel-render.md) | Split deploy: Vercel web + Render API | Accepted |
| [009](009-postgresql-prisma.md) | PostgreSQL with Prisma ORM | Accepted |
| [010](010-fastify-over-express.md) | Fastify over Express for API | Accepted |

## Adding a new ADR

1. Copy the template from any existing ADR
2. Number sequentially: `011-short-title.md`
3. Add to the index table above
4. Link from relevant documentation pages

## Inspired by

[Michael Nygard's ADR format](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) — adapted for MilaCart.
