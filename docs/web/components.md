# Components

Client and server components in the web app.

## Client components

### CreateCartForm

**File:** `apps/web/src/app/create-cart-form.tsx`

- Creates cart via `POST /api/carts`
- Redirects to `/carts/{id}` on success
- Fields: name (required, max 80), description (optional, max 300)

### CartList

**File:** `apps/web/src/app/cart-list.tsx`

- Renders cart links on home page
- Delete cart with confirmation
- Shows item count per cart

### AddItemForm

**File:** `apps/web/src/app/carts/[id]/add-item-form.tsx`

- Pastes product URL from Amazon, Flipkart, or Myntra
- Optional notes field
- Calls `POST /api/carts/:id/items`
- Refreshes page on success via `router.refresh()`

### CartItems

**File:** `apps/web/src/app/carts/[id]/cart-items.tsx`

- Groups items by store via `groupItemsByStore()`
- Per item actions:
  - **↻ Refresh** — `POST .../refresh`
  - **Delete** — `DELETE .../items/:id`
  - **Buy** — links to `/r/{itemId}` on API

### DeleteCartButton

**File:** `apps/web/src/app/carts/[id]/delete-cart-button.tsx`

- Confirms then deletes cart
- Redirects to home

### ShareLinkCopy

**File:** `components/share-link-copy.tsx`

- Shows full share URL with **Copy link** button on cart detail page

### ShareProductPicker

**File:** `components/share-product-picker.tsx`

- Used on `/add` when a product URL is shared into MilaCart
- Previews product via `POST /api/resolve`
- Add to existing cart or create new cart and add

### ProductThumb / ProductTitle

**File:** `apps/web/src/components/product-thumb.tsx`

`ProductThumb`:

- Shows product image if available
- Falls back to store initial letter in a colored placeholder
- `onError` handler switches to placeholder on broken images
- Uses native `<img>` (external store URLs — not `next/image`)

`ProductTitle`:

- Decodes HTML entities (`&amp;`, `&quot;`, etc.)

## Server components

Pages (`page.tsx` files) are server components by default. They:

- Fetch data from API at request time
- Pass data as props to client components
- Handle `notFound()` for missing carts

## Utilities

### `lib/api.ts`

Typed HTTP client — see [API routes](../api/routes.md).

### `lib/cart.ts`

| Function | Purpose |
|----------|---------|
| `storeLabel(storeId)` | `"amazon"` → `"Amazon"` |
| `groupItemsByStore(items)` | `Map<storeId, items[]>` |
| `formatPrice(amount, currency)` | `Intl.NumberFormat` en-IN |

## CSS classes

Common classes from `globals.css`:

| Class | Usage |
|-------|-------|
| `.container` | Page max-width wrapper |
| `.card` | Content card |
| `.btn` / `.btn-secondary` | Buttons |
| `.input` / `.textarea` | Form fields |
| `.item-row` | Product list row (grid layout) |
| `.item-thumb` | Product image / placeholder |
| `.muted` | Secondary text |
| `.error` | Error messages |
| `.empty` | Empty state text |
