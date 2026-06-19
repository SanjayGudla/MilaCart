# MilaCart Documentation

Welcome to the **single source of truth** for MilaCart — architecture, design decisions, APIs, and developer guides.

MilaCart is a collaborative shopping cart platform. Users create named carts, add products from Indian e-commerce stores (Amazon, Flipkart, Myntra), and share a single link. Purchases happen on the original store; MilaCart is a **planning layer**, not a checkout replacement.

## Quick links

| I want to… | Go to |
|------------|-------|
| Run the project locally | [Installation](getting-started/installation.md) |
| Understand the architecture | [System overview](architecture/system-overview.md) |
| Add a new store adapter | [Adding a new adapter](adapters/adding-new-adapter.md) |
| Look up API endpoints | [API routes](api/routes.md) |
| Deploy for free | [Deployment](deployment/index.md) |
| Understand *why* we built it this way | [Architecture decisions](decisions/index.md) |

## Stack at a glance

```mermaid
graph LR
  Browser["Browser / PWA"] --> Web["Next.js Web"]
  Web --> API["Fastify API"]
  API --> DB["PostgreSQL"]
  API --> Amazon["Amazon Adapter"]
  API --> Flipkart["Flipkart Adapter"]
  API --> Myntra["Myntra Adapter"]
  Amazon --> Core["@milacart/core"]
  Flipkart --> Core
  Myntra --> Core
```

## Repository layout

```
milacart/
├── apps/api/          Fastify REST API + Prisma
├── apps/web/          Next.js frontend + PWA
├── packages/core/     Plugin system + shared types
├── packages/adapters/ Store-specific plugins
├── deploy/            Production deploy configs
└── docs/              This documentation (MkDocs)
```

## Documentation conventions

- **Architecture Decision Records (ADRs)** live under [Decisions](decisions/index.md) and capture *why*, not just *what*.
- Code paths are relative to the repository root unless stated otherwise.
- Package names use the `@milacart/*` scope.
- **Every code change must update docs** — see [Maintaining Documentation](contributing.md).

## Serve docs locally

```bash
pip install -r docs/requirements.txt
mkdocs serve
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000).
