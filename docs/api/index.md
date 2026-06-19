# API Reference

**Package:** `@milacart/api`  
**Default URL:** `http://localhost:3001`  
**Framework:** Fastify 5

## Documents

| Page | Content |
|------|---------|
| [Routes](routes.md) | HTTP endpoints |
| [Database](database.md) | Prisma models |
| [Services](services.md) | Business logic layer |

## Health check

```http
GET /health
```

```json
{
  "status": "ok",
  "plugins": ["amazon", "flipkart", "myntra"]
}
```

## Error format

Failed requests return JSON:

```json
{
  "error": "Human-readable message"
}
```

HTTP status codes follow REST conventions (400 validation, 404 not found, 500 server error).

## CORS

Configured via `CORS_ORIGIN` env var. Must match the web app origin exactly in production.

Allowed methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`.

## Source layout

```
apps/api/src/
├── index.ts           Bootstrap
├── config.ts          Env + adapters config
├── db.ts              Prisma singleton
├── plugins/setup.ts   Adapter registration
├── routes/
│   ├── carts.ts       Cart CRUD + items
│   ├── resolve.ts     URL resolution
│   └── redirect.ts    Affiliate redirects
└── services/
    ├── carts.ts       Cart business logic
    ├── resolver.ts    Resolve context + delegate
    └── merge-resolved.ts  Refresh merge logic
```
