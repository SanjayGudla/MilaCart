# Data Flow

## Flow 1: Add product to cart

```mermaid
sequenceDiagram
  participant User
  participant Web
  participant API
  participant Registry as PluginRegistry
  participant Adapter as Store Adapter
  participant Store as E-commerce Site
  participant DB as PostgreSQL

  User->>Web: Paste product URL
  Web->>API: POST /api/carts/:id/items
  API->>Registry: resolve(url)
  Registry->>Adapter: canHandle + resolve
  Adapter->>Store: fetch HTML / API (optional)
  Store-->>Adapter: product metadata
  Adapter-->>Registry: ResolvedProduct
  Registry-->>API: ResolvedProduct
  API->>DB: INSERT CartItem
  API-->>Web: { item }
  Web-->>User: Show title, image, price
```

### Steps in detail

1. **User** pastes a URL in `AddItemForm` (`apps/web/src/app/carts/[id]/add-item-form.tsx`)
2. **Web** calls `POST /api/carts/:cartId/items` with `{ productUrl, quantity, notes }`
3. **API** (`services/carts.ts`) calls `resolveProductUrl(registry, url)`
4. **Registry** picks the first enabled adapter where `canHandle(url)` is true
5. **Adapter** runs URL pipeline → enrichment → returns `ResolvedProduct`
6. **API** persists `CartItem` with resolved fields
7. **Web** refreshes the cart view

## Flow 2: Refresh item metadata

```mermaid
sequenceDiagram
  participant User
  participant Web
  participant API
  participant Merge as merge-resolved
  participant DB

  User->>Web: Click refresh (↻)
  Web->>API: POST /api/carts/:cartId/items/:itemId/refresh
  API->>API: Re-resolve productUrl
  API->>Merge: pickTitle, pickOptional
  Note over Merge: Don't overwrite good data<br/>with placeholder titles
  API->>DB: UPDATE CartItem
  API-->>Web: { item }
```

See [merge-resolved service](../api/services.md#merge-resolved) for merge logic.

## Flow 3: Share cart

```mermaid
sequenceDiagram
  participant Owner
  participant Friend
  participant Web
  participant API

  Owner->>Web: Open cart page
  Note over Owner: Copy share link /share/{slug}
  Friend->>Web: GET /share/{slug}
  Web->>API: GET /api/share/{slug}
  API-->>Web: Cart + items (read-only)
  Friend->>Web: Click Buy on item
  Web->>API: GET /r/{itemId}
  API->>API: Record OutboundClick
  API-->>Friend: 302 redirect to store
```

## Flow 4: PWA share from store app

```mermaid
sequenceDiagram
  participant Store as Amazon/Flipkart
  participant Web
  participant API
  participant User

  Store->>Web: Share → MilaCart → /share-target
  Web->>Web: Redirect /add?url=...
  Web->>API: POST /api/resolve (preview)
  User->>Web: Pick cart or create new
  Web->>API: POST /api/carts/:id/items
  Web->>User: Open /carts/{id}
```

See [PWA and share target](../web/pwa-and-share-target.md).

## Flow 5: Resolve without persisting

`POST /api/resolve` — useful for debugging adapters:

```bash
curl -X POST http://localhost:3001/api/resolve \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.in/dp/B0GPLCBRQC"}'
```

Returns a `ResolvedProduct` without creating a cart item.
