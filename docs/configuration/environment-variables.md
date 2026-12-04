# Environment Variables

## API (`apps/api/.env`)

Templates: `deploy/env/api.local.example`, `deploy/env/api.production.example`

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `PORT` | No | `3001` | HTTP listen port |
| `HOST` | No | `0.0.0.0` | Bind address |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Comma-separated allowed web origins (dev also allows localhost, 127.0.0.1, and LAN IPs) |
| `NODE_ENV` | No | — | Set to `production` on deploy |

### Local example

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5433/milacart
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000
```

### Production example

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=https://milacart.vercel.app
NODE_ENV=production
```

!!! warning "CORS must match exactly"
    No trailing slash. `https://milacart.vercel.app` not `https://milacart.vercel.app/`

## Web (`apps/web/.env`)

Templates: `deploy/env/web.local.example`, `deploy/env/web.production.example`

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `API_URL` | No | `http://localhost:3001` | Server-side API target; Next.js proxies `/api/*` and `/r/*` to this URL |
| `ALLOWED_DEV_ORIGINS` | No | — | Comma-separated LAN IPs for phone dev testing (e.g. `192.168.1.10`) |

### Local example

```env
API_URL=http://localhost:3001
# When testing from phone on Wi-Fi:
ALLOWED_DEV_ORIGINS=192.168.1.10
```

### Production example

```env
API_URL=https://milacart-api.onrender.com
```

!!! info "Browser requests use the Next.js proxy"
    Client-side code calls same-origin paths like `/api/carts`. Next.js rewrites forward them to `API_URL`, so you don't need a separate public API URL for CORS in production.

## Loading

| App | Mechanism |
|-----|-----------|
| API | `process.env` read in `apps/api/src/config.ts` and Prisma |
| Web | `API_URL` for SSR; browser uses same-origin `/api/*` proxy via `next.config.mjs` |
| Adapters | Config from `adapters.config.json`, not env vars |

## Phone testing on LAN

Open the app at `http://<your-ip>:3000` from your phone. Browser API calls go through the Next.js proxy, so no extra CORS or `NEXT_PUBLIC_API_URL` setup is needed.

Optional — stop the Next.js cross-origin dev warning:

```env
# apps/web/.env
ALLOWED_DEV_ORIGINS=192.168.1.10
```

Replace `192.168.1.10` with your machine's IP.
