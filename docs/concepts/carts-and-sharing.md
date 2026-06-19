# Carts and Sharing

## Cart

A **cart** is a named collection of products from one or more stores.

| Field | Description |
|-------|-------------|
| `id` | Internal cuid — used in owner URLs (`/carts/{id}`) |
| `name` | Display name (e.g. "Wedding outfits") |
| `description` | Optional note |
| `shareSlug` | Public identifier — 10-char nanoid, used in share URLs |
| `ownerId` | Reserved for future auth — **not used in MVP** |

## Cart item

Each item represents one product link:

| Field | Description |
|-------|-------------|
| `productUrl` | Original URL the user pasted |
| `canonicalUrl` | Normalized URL from the adapter |
| `externalProductId` | ASIN, Flipkart pid, Myntra style ID |
| `storeId` | Plugin ID: `amazon`, `flipkart`, `myntra` |
| `title`, `imageUrl`, `priceAmount` | Enriched metadata (best-effort) |
| `quantity` | Default 1 |
| `notes` | User annotation (e.g. "Size M, blue") |
| `status` | `considering` \| `selected` \| `purchased` \| `removed` — **stored but not exposed in UI yet** |

## Two URL types

| URL pattern | Who uses it | Access |
|-------------|-------------|--------|
| `/carts/{id}` | Cart owner | Full CRUD — add, refresh, delete items |
| `/share/{shareSlug}` | Anyone with link | Read-only — view items, click Buy |

!!! warning "No access control on owner URL"
    The cart `id` is not secret. MVP has no login — treat owner URLs as convenience links, not security boundaries. See [ADR-007](../decisions/007-no-auth-mvp.md).

## Share slug generation

```typescript
// apps/api/src/services/carts.ts
import { customAlphabet } from "nanoid";
const nanoid = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 10);
```

10 lowercase alphanumeric characters — short enough to share, non-sequential (not guessable like auto-increment IDs).

## Grouping in UI

The web app groups items by `storeId` using `groupItemsByStore()` in `apps/web/src/lib/cart.ts`. Each group shows the store label (Amazon, Flipkart, Myntra).

## Collaborative use case

MilaCart is designed for **planning together**:

1. One person creates a cart and adds items
2. Shares `/share/{slug}` link via WhatsApp, etc.
3. Others view items and click **Buy** on the original store
4. No shared checkout — each person buys independently
