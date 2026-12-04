# Installation

## 1. Clone the repository

```bash
git clone <your-repo-url> milacart
cd milacart
```

## 2. Install dependencies

```bash
pnpm install
```

`postinstall` automatically runs `prisma generate` for the API.

## 3. Start PostgreSQL

MilaCart uses **PostgreSQL** (SQLite is not supported). The easiest local option:

```bash
docker compose -f deploy/docker-compose.yml up -d
```

This starts Postgres with:

| Setting | Value |
|---------|-------|
| User | `POSTGRES_USER` in `deploy/docker-compose.yml` |
| Password | `POSTGRES_PASSWORD` in `deploy/docker-compose.yml` |
| Database | `milacart` |
| Port | `5433` (host) → `5432` (container) |

## 4. Configure environment

```bash
cp deploy/env/api.local.example apps/api/.env
cp deploy/env/web.local.example apps/web/.env
```

## 5. Run database migrations

```bash
pnpm --filter @milacart/api db:migrate:deploy
```

## 6. Start development servers

```bash
pnpm dev
```

| URL | Service |
|-----|---------|
| http://localhost:3000 | Web app |
| http://localhost:3001 | API |
| http://localhost:3001/health | Health check |

## Verify installation

```bash
curl http://localhost:3001/health
```

Expected response:

```json
{
  "status": "ok",
  "plugins": ["amazon", "flipkart", "myntra"]
}
```

## Troubleshooting

!!! failure "TypeScript lib files not found"
    Run a clean install: `rm -rf node_modules && pnpm install`

!!! failure "Database connection failed"
    Ensure Docker Postgres is running and `DATABASE_URL` in `apps/api/.env` matches the compose credentials.

!!! failure "CORS errors in browser"
    `CORS_ORIGIN` in `apps/api/.env` must match the web URL exactly (`http://localhost:3000`).
