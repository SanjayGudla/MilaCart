# Database

**ORM:** Prisma 6  
**Database:** PostgreSQL  
**Schema:** `apps/api/prisma/schema.prisma`

## Entity relationship

```mermaid
erDiagram
  Cart ||--o{ CartItem : contains
  Cart ||--o{ OutboundClick : tracks
  CartItem ||--o{ OutboundClick : tracks

  Cart {
    string id PK
    string name
    string description
    string shareSlug UK
    string ownerId
    datetime createdAt
    datetime updatedAt
  }

  CartItem {
    string id PK
    string cartId FK
    string storeId
    string productUrl
    string canonicalUrl
    string externalProductId
    string title
    string imageUrl
    float priceAmount
    string priceCurrency
    int quantity
    string notes
    string status
    datetime createdAt
    datetime updatedAt
  }

  OutboundClick {
    string id PK
    string cartItemId FK
    string cartId FK
    string storeId
    string targetUrl
    datetime createdAt
  }
```

## Cart

| Field | Type | Notes |
|-------|------|-------|
| `id` | `String` @id @default(cuid()) | Primary key |
| `name` | `String` | Required |
| `description` | `String?` | Optional |
| `shareSlug` | `String` @unique | Public share identifier |
| `ownerId` | `String?` | Reserved — not used in MVP |
| `createdAt` | `DateTime` @default(now()) | |
| `updatedAt` | `DateTime` @updatedAt | Bumped on item changes |

## CartItem

| Field | Type | Notes |
|-------|------|-------|
| `id` | `String` @id @default(cuid()) | |
| `cartId` | `String` FK → Cart | Cascade delete |
| `storeId` | `String` | Plugin ID (`amazon`, etc.) |
| `productUrl` | `String` | Original pasted URL |
| `canonicalUrl` | `String` | Adapter-normalized URL |
| `externalProductId` | `String?` | ASIN, pid, style ID |
| `title` | `String` | Enriched or placeholder |
| `imageUrl` | `String?` | |
| `priceAmount` | `Float?` | |
| `priceCurrency` | `String?` @default("INR") | |
| `quantity` | `Int` @default(1) | |
| `notes` | `String?` | User annotation |
| `status` | `String` @default("considering") | Not exposed in API/UI yet |

**Indexes:** `cartId`, `storeId`

## OutboundClick

Click analytics for affiliate redirects.

| Field | Type | Notes |
|-------|------|-------|
| `id` | `String` @id @default(cuid()) | |
| `cartItemId` | `String` FK → CartItem | Cascade delete |
| `cartId` | `String` FK → Cart | Cascade delete |
| `storeId` | `String` | |
| `targetUrl` | `String` | Final redirect URL |
| `createdAt` | `DateTime` @default(now()) | |

## Migrations

Located in `apps/api/prisma/migrations/`.

| Command | When |
|---------|------|
| `pnpm --filter @milacart/api db:migrate` | Local dev — create/apply migrations |
| `pnpm --filter @milacart/api db:migrate:deploy` | Production — apply pending only |
| `pnpm --filter @milacart/api db:push` | Prototyping — push schema without migration |

Production Docker startup runs `prisma migrate deploy` automatically via `deploy/scripts/start-api.sh`.

## Local database

```bash
docker compose -f deploy/docker-compose.yml up -d
```

Connection string:

```
postgresql://USER:PASSWORD@localhost:5433/milacart
```

Replace `USER` and `PASSWORD` with the `POSTGRES_USER` / `POSTGRES_PASSWORD` values in `deploy/docker-compose.yml`.

See [ADR-009](../decisions/009-postgresql-prisma.md).

## Prisma client

Singleton in `apps/api/src/db.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
export const prisma = new PrismaClient();
```

Generated on `pnpm install` via root `postinstall` hook.
