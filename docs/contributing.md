# Maintaining Documentation

**`docs/` is the single source of truth.** It must stay in sync with the codebase.

## Rule

> **Every code change that affects behavior, architecture, configuration, or APIs must include a corresponding documentation update in the same change.**

Do not treat docs as a follow-up task. If you change code, update docs before considering the work done.

## What to update

| Code change | Update these docs |
|-------------|-------------------|
| New API route or changed request/response | `docs/api/routes.md`, possibly `docs/api/services.md` |
| Prisma schema change | `docs/api/database.md`, new migration noted |
| New/changed adapter or URL handler | `docs/adapters/{store}.md`, `docs/plugin-system/url-handlers.md` |
| Plugin interface or registry change | `docs/plugin-system/`, relevant ADR |
| Web page or component change | `docs/web/pages-and-routes.md`, `docs/web/components.md` |
| Env var or config change | `docs/configuration/`, `deploy/env/*.example` |
| Deploy process change | `deploy/README.md`, `docs/deployment/index.md` |
| Significant design choice | New ADR in `docs/decisions/` |
| New package or folder structure | `docs/getting-started/project-structure.md`, `docs/architecture/monorepo.md` |

## ADRs (Architecture Decision Records)

When a decision is **final** and affects how the system is built:

1. Create `docs/decisions/0XX-short-title.md`
2. Add it to `docs/decisions/index.md` and `mkdocs.yml` nav
3. Link from the relevant feature doc

Skip ADRs for trivial bug fixes. Use them for choices future developers will ask "why?" about.

## Docs checklist (before PR / commit)

- [ ] Behavior described in docs matches actual code
- [ ] API examples still valid
- [ ] Env examples in `deploy/env/` match `.env.example` files
- [ ] Known gaps / incomplete features marked with status in docs (not hidden)
- [ ] `mkdocs.yml` nav updated if new pages added
- [ ] ADR added if architecture decision was made

## Serve locally

```bash
pip install -r docs/requirements.txt
pnpm docs:serve
```

## Style

- Write for developers joining the project cold
- Prefer tables and diagrams (Mermaid) for flows
- Use `!!! note` / `!!! warning` admonitions for gaps and caveats
- Keep prose clear — Confluence-style reference, not marketing copy
