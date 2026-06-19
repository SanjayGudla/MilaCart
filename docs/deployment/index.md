# Deployment

Production deployment guide for MilaCart.

## Recommended stack (free tier)

| Component | Service | Cost |
|-----------|---------|------|
| Web (Next.js) | [Vercel](https://vercel.com) | Free hobby |
| API (Fastify) | [Render](https://render.com) | Free (cold starts) |
| Database | [Neon](https://neon.tech) | Free 0.5 GB |

```
Browser/PWA → Vercel → Render API → Neon Postgres
```

## Architecture

```mermaid
graph LR
  User["Users"] --> Vercel["Vercel<br/>apps/web"]
  Vercel --> Render["Render<br/>apps/api"]
  Render --> Neon["Neon<br/>PostgreSQL"]
  Render --> Stores["Amazon / Flipkart / Myntra"]
```

## Quick deploy steps

### 1. Neon — database

1. Create project at [neon.tech](https://neon.tech)
2. Copy **pooled** connection string
3. Ensure `?sslmode=require` is present

### 2. Render — API

**Option A:** Blueprint from `deploy/render.yaml`

1. Render → New → Blueprint → connect repo
2. Set `DATABASE_URL` and `CORS_ORIGIN` secrets

**Option B:** Docker web service

- Dockerfile: `deploy/Dockerfile.api`
- Health check: `/health`

Migrations run automatically on container start.

### 3. Vercel — web

1. Import GitHub repo
2. **Root Directory:** `apps/web`
3. Set `NEXT_PUBLIC_API_URL` to your Render API URL
4. Deploy

## Deploy folder reference

All deploy configs live in `deploy/`:

| File | Purpose |
|------|---------|
| `README.md` | Detailed deploy guide |
| `render.yaml` | Render Blueprint |
| `Dockerfile.api` | Production API image |
| `docker-compose.yml` | Local Postgres |
| `fly.toml` | Optional Fly.io config |
| `vercel.json` | Vercel build reference |
| `env/*.example` | Environment templates |
| `scripts/start-api.sh` | Migrate + start |

## Environment variables (production)

=== "API (Render)"

    ```env
    DATABASE_URL=postgresql://...@neon.tech/...?sslmode=require
    CORS_ORIGIN=https://your-app.vercel.app
    PORT=3001
    HOST=0.0.0.0
    NODE_ENV=production
    ```

=== "Web (Vercel)"

    ```env
    NEXT_PUBLIC_API_URL=https://milacart-api.onrender.com
    ```

## Alternative: Fly.io

```bash
fly launch --config deploy/fly.toml
fly secrets set DATABASE_URL=... CORS_ORIGIN=...
fly deploy
```

See `deploy/fly.toml` for Mumbai (`bom`) region defaults.

## Post-deploy checklist

- [ ] `GET https://api-url/health` returns `status: ok`
- [ ] Create cart on Vercel URL
- [ ] Add Amazon product URL
- [ ] Share link works in incognito
- [ ] Buy button redirects to store
- [ ] PWA installable on phone (HTTPS)

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | `CORS_ORIGIN` must exactly match Vercel URL |
| API 502 cold start | Wait 30–60s on Render free tier |
| DB connection fail | Use Neon pooled URL with SSL |
| Missing product images | Store may block cloud IPs — expected on free tier |

## Related ADR

[ADR-008: Split deploy Vercel + Render](../decisions/008-split-deploy-vercel-render.md)

## Full guide

See also: [`deploy/README.md`](https://github.com/your-org/milacart/blob/main/deploy/README.md) in the repository.
