# Local Development

## Dev command

```bash
pnpm dev
```

Turbo runs these tasks in parallel:

| Package | Command | Purpose |
|---------|---------|---------|
| `@milacart/web` | `next dev --port 3000` | Web UI with hot reload |
| `@milacart/api` | `tsx watch src/index.ts` | API with hot reload |
| `@milacart/core` | `tsc --watch` | Rebuild shared types |
| `@milacart/adapter-*` | `tsc --watch` | Rebuild adapter packages |

!!! tip "predev hook"
    Root `predev` verifies TypeScript is installed before starting. If `pnpm dev` fails immediately, run `pnpm install`.

## Common scripts

| Command | Description |
|---------|-------------|
| `pnpm build` | Production build (all packages) |
| `pnpm typecheck` | TypeScript check across monorepo |
| `pnpm lint` | ESLint across all packages |
| `pnpm --filter @milacart/api db:migrate` | Create/apply dev migrations |
| `pnpm --filter @milacart/api db:migrate:deploy` | Apply migrations (production-style) |

## Testing a product URL

=== "curl"

    ```bash
    curl -X POST http://localhost:3001/api/resolve \
      -H "Content-Type: application/json" \
      -d '{"url": "https://www.amazon.in/dp/B0GPLCBRQC"}'
    ```

=== "Web UI"

    1. Create a cart at http://localhost:3000
    2. Paste a product URL in **Add product**
    3. Confirm title and image appear

## Supported URL examples

| Store | Example |
|-------|---------|
| Amazon | `https://www.amazon.in/dp/B0GPLCBRQC` |
| Amazon short | `https://amzn.in/d/05UwdtqM` |
| Flipkart | Full SEO URL with `?pid=` |
| Myntra | Full SEO path ending in `/{styleId}/buy` |

## IDE setup

The repo includes `.vscode/settings.json`:

- Workspace TypeScript SDK
- ESLint flat config with fix-on-save
- Recommended extensions: ESLint

Reload the window after `pnpm install` if you see red squiggles on `@milacart/*` imports.

## Documentation

Serve this docs site locally:

```bash
pip install -r docs/requirements.txt
mkdocs serve
```
