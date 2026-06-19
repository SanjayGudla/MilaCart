# Monorepo

## Workspace tool: pnpm

pnpm workspaces link packages via `workspace:*` protocol:

```json
{
  "dependencies": {
    "@milacart/core": "workspace:*"
  }
}
```

Benefits:

- Single `node_modules` hoist at root (disk efficient)
- Strict dependency boundaries
- `pnpm --filter @milacart/api <cmd>` targets one package

## Task orchestration: Turborepo

`turbo.json` defines the pipeline:

| Task | `dependsOn` | Outputs | Notes |
|------|-------------|---------|-------|
| `build` | `^build` | `dist/**`, `.next/**` | Builds deps first |
| `dev` | — | — | Persistent, no cache |
| `typecheck` | `^build` | — | Needs built `.d.ts` files |
| `lint` | — | — | Independent per package |
| `clean` | — | — | No cache |

## Package dependency graph

```mermaid
graph TD
  Web["@milacart/web"] --> Core["@milacart/core"]
  API["@milacart/api"] --> Core
  API --> Amazon["@milacart/adapter-amazon"]
  API --> Flipkart["@milacart/adapter-flipkart"]
  API --> Myntra["@milacart/adapter-myntra"]
  Amazon --> Core
  Flipkart --> Core
  Myntra --> Core
```

**Rule:** `core` must never depend on adapters or apps.

## Module system

All packages use **ESM**:

- `"type": "module"` in `package.json`
- `.js` extensions in TypeScript imports (`import { x } from "./foo.js"`)
- `"moduleResolution": "NodeNext"` in tsconfig

## Package exports

Published-style `exports` field in `package.json`:

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  }
}
```

The API and web consume **built** `dist/` output. Run `pnpm build` (or `tsc --watch` in dev) before imports resolve in some tooling.

## Shared config package

`@milacart/config` contains only JSON tsconfig files — no build step, no `dist/`.

## Adding a new workspace package

1. Create directory under `packages/` or `packages/adapters/`
2. Add `package.json` with `@milacart/` scope
3. Ensure path is covered by `pnpm-workspace.yaml`
4. Add TypeScript project reference in root `tsconfig.json`
5. Add Turbo task participation via `scripts` in `package.json`
