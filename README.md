# MilaCart

Shop together, from anywhere. Create shareable carts, add products from Amazon, Flipkart, Myntra, and share one link.

## Local development

```bash
pnpm install
docker compose -f deploy/docker-compose.yml up -d   # Postgres
cp deploy/env/api.local.example apps/api/.env
cp deploy/env/web.local.example apps/web/.env
pnpm --filter @milacart/api db:migrate:deploy
pnpm dev
```

- Web: http://localhost:3000  
- API: http://localhost:3001  

## Deploy (free)

See **[deploy/README.md](./deploy/README.md)** for Vercel + Render + Neon setup.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start web + API + adapter watchers |
| `pnpm build` | Production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |
| `pnpm docs:serve` | Serve documentation locally |
| `pnpm docs:build` | Build static documentation site |

## Documentation

**[docs/index.md](./docs/index.md)** — full developer documentation (MkDocs Material).

Serve locally:

```bash
pip install -r docs/requirements.txt
pnpm docs:serve
```

Open http://127.0.0.1:8000

## License

[MIT](./LICENSE)
