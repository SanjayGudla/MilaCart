# ADR-008: Split Deploy — Vercel + Render

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

MilaCart has two deployable services: a Next.js web app and a Fastify API with long-running connections and Prisma. We need free-tier hosting for an MVP.

## Decision

| Service | Host | Reason |
|---------|------|--------|
| Web (`apps/web`) | Vercel | Best Next.js support, free HTTPS, CDN |
| API (`apps/api`) | Render (Docker) | Long-lived Node process, free tier |
| Database | Neon | Free PostgreSQL, always on |

Alternative documented: Fly.io via `deploy/fly.toml`.

## Consequences

**Positive:**

- $0 hosting for MVP
- Each service scales independently
- Vercel handles Next.js optimizations automatically

**Negative:**

- CORS configuration required (`CORS_ORIGIN`)
- Render free tier cold starts (~30–60s after idle)
- Two services to monitor and deploy
- `NEXT_PUBLIC_API_URL` must point to Render URL

## Related

- [Deployment](../deployment/index.md)
- [Environment variables](../configuration/environment-variables.md)
