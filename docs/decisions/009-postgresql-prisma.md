# ADR-009: PostgreSQL with Prisma

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

Carts, items, and click analytics need persistent relational storage. SQLite was used during early development but doesn't work on ephemeral cloud filesystems (Render, Vercel).

## Decision

Use **PostgreSQL** via **Prisma ORM** with migrations in `apps/api/prisma/migrations/`.

Local development uses Docker Compose Postgres (`deploy/docker-compose.yml`). Production uses Neon.

Migrations run automatically on API container start (`deploy/scripts/start-api.sh`).

## Consequences

**Positive:**

- Production-ready from day one
- Prisma provides type-safe queries and migrations
- Neon free tier is always-on (no cold start for DB)

**Negative:**

- Local dev requires Docker for Postgres (or a Neon dev branch)
- SQLite no longer supported
- Migration discipline required for schema changes

## Related

- [Database](../api/database.md)
- [Installation](../getting-started/installation.md)
