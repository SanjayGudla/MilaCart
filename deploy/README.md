# MilaCart deployment

Free-tier stack: **Vercel** (web) + **Render** (API) + **Neon** (Postgres).

```
Browser / PWA  →  Vercel (Next.js)  →  Render (Fastify API)  →  Neon (Postgres)
```

## Prerequisites

- GitHub repo with this code pushed
- Accounts: [Vercel](https://vercel.com), [Render](https://render.com), [Neon](https://neon.tech) (all free)

---

## 1. Database (Neon)

1. Create a project on Neon (region close to your users, e.g. `ap-southeast-1`).
2. Copy the **pooled** connection string (`postgresql://...?sslmode=require`).
3. Save it — you'll use it as `DATABASE_URL` on Render.

### Local Postgres (optional, mirrors production)

```bash
docker compose -f deploy/docker-compose.yml up -d
```

Connection string:

```
postgresql://USER:PASSWORD@localhost:5433/milacart
```

Replace `USER` and `PASSWORD` with the `POSTGRES_USER` / `POSTGRES_PASSWORD` values in `deploy/docker-compose.yml`.

---

## 2. API (Render)

### Option A — Blueprint (recommended)

1. Render dashboard → **New** → **Blueprint**
2. Point at this repo; Render reads `deploy/render.yaml`
3. Set secret env vars when prompted:
   - `DATABASE_URL` — Neon connection string
   - `CORS_ORIGIN` — your Vercel URL (e.g. `https://milacart.vercel.app`)

### Option B — Manual web service

| Setting | Value |
|---------|-------|
| Runtime | Docker |
| Dockerfile | `deploy/Dockerfile.api` |
| Health check path | `/health` |

**Environment variables**

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Neon pooled URL |
| `CORS_ORIGIN` | `https://your-app.vercel.app` |
| `PORT` | `3001` |
| `HOST` | `0.0.0.0` |
| `NODE_ENV` | `production` |

Note your API URL, e.g. `https://milacart-api.onrender.com`.

> Render free tier spins down after ~15 min idle. First request may take 30–60s (cold start).

---

## 3. Web (Vercel)

1. Import the GitHub repo on Vercel.
2. **Root Directory:** `apps/web`
3. Framework: Next.js (auto-detected)
4. **Environment variable:**

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_API_URL` | `https://milacart-api.onrender.com` |

5. Deploy.

Optional: copy `deploy/vercel.json` settings — Vercel usually auto-detects Next.js in `apps/web`.

---

## 4. Run migrations (first deploy)

Migrations run automatically in the Docker/Render start command. To run manually:

```bash
DATABASE_URL="your-neon-url" pnpm --filter @milacart/api db:migrate:deploy
```

---

## 5. PWA + share from Amazon / Flipkart

After deploy:

1. Open your Vercel URL on a phone (HTTPS required).
2. **Add to Home Screen** to install the PWA.
3. In Amazon or Flipkart → **Share** → choose **MilaCart** (when share-target flow is wired up).

---

## Files in this folder

| File | Purpose |
|------|---------|
| `render.yaml` | Render Blueprint for the API |
| `Dockerfile.api` | Production API image (monorepo-aware) |
| `docker-compose.yml` | Local Postgres for dev/prod parity |
| `fly.toml` | Optional Fly.io deploy |
| `vercel.json` | Reference Vercel settings for `apps/web` |
| `env/*.example` | Environment variable templates |
| `scripts/build-api.sh` | Build script for non-Docker hosts |
| `scripts/start-api.sh` | Migrate + start API |

---

## Affiliate tags (optional)

Edit `apps/api/adapters.config.json` before deploy:

```json
{
  "plugins": {
    "amazon": { "config": { "affiliateTag": "yourtag-21" } },
    "flipkart": { "config": { "affiliateId": "yourid" } }
  }
}
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | `CORS_ORIGIN` on API must exactly match the Vercel URL (no trailing slash) |
| API 502 on first hit | Render cold start — wait and retry |
| DB connection failed | Use Neon **pooled** URL; ensure `?sslmode=require` |
| Product images missing | Store may block cloud IPs — refresh button on cart item |
| `prisma migrate` fails locally | Ensure Postgres is running (`docker compose ... up -d`) |

---

## Cost

| Service | Free tier |
|---------|-----------|
| Vercel | Hobby — sufficient for MVP |
| Render | 750 hrs/mo, spins down when idle |
| Neon | 0.5 GB storage, always on |

---

## Documentation site

Developer docs (MkDocs Material) can be hosted on **GitHub Pages** for free:

```bash
pip install -r docs/requirements.txt
mkdocs serve   # local: http://127.0.0.1:8000
```

Enable **Settings → Pages → GitHub Actions** in your repo. The workflow at `.github/workflows/docs.yml` deploys on push to `main`.
