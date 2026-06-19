# Getting Started

This section covers everything you need to clone, configure, and run MilaCart on your machine.

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | ≥ 20 | Runtime |
| pnpm | 9.15.x | Package manager (enforced via `packageManager` in root `package.json`) |
| Docker | optional | Local PostgreSQL via `deploy/docker-compose.yml` |
| Python | ≥ 3.9 | Optional — only for serving this documentation |

## What you'll run

| Service | Port | Package |
|---------|------|---------|
| Web app | 3000 | `@milacart/web` |
| API | 3001 | `@milacart/api` |
| PostgreSQL | 5433 | Docker Compose |

## Next steps

1. [Installation](installation.md) — clone, install deps, database setup
2. [Local development](local-development.md) — `pnpm dev`, env vars, common tasks
3. [Project structure](project-structure.md) — monorepo layout explained
