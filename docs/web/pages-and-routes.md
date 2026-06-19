# Pages and Routes

Next.js App Router pages in `apps/web/src/app/`.

## Route map

| Route | File | Rendering | Description |
|-------|------|-----------|-------------|
| `/` | `page.tsx` | Server | Home — cart list + create form |
| `/carts/[id]` | `carts/[id]/page.tsx` | Server | Cart detail — add items, share link |
| `/share/[slug]` | `share/[slug]/page.tsx` | Server | Public read-only shared cart |
| `/add` | `add/page.tsx` | Server | Add shared product URL to a cart (PWA + paste) |
| `/share-target` | `share-target/page.tsx` | Server | PWA Web Share Target receiver |

## Home (`/`)

**Server component** — fetches cart list on render.

Sections:

1. Hero — tagline and description
2. `CreateCartForm` — client component
3. `CartList` — client component with delete

Error state shown if API is unreachable.

## Cart detail (`/carts/[id]`)

**Server component** — fetches cart + items.

Displays:

- Cart name and description
- Share link: `/share/{shareSlug}`
- `DeleteCartButton`
- `AddItemForm`
- `CartItems` — grouped by store

## Share page (`/share/[slug]`)

**Public read-only** view for anyone with the link.

- Fetches via `GET /api/share/{slug}`
- Items grouped by store
- **Buy** buttons link to `{API_URL}/r/{itemId}`
- Affiliate disclosure footer

## Share target (`/share-target`)

PWA Web Share Target endpoint. See [PWA and share target](pwa-and-share-target.md).

Extracts URL from query params (`url`, `text`, or `title`) and redirects to `/?share={encodedUrl}`.

## Layout

`apps/web/src/app/layout.tsx`:

- Sets page metadata (title, description)
- Links PWA manifest
- Applies global CSS

## Navigation flow

```mermaid
graph LR
  Home["/"] -->|Create cart| Cart["/carts/{id}"]
  Cart -->|Copy share link| Share["/share/{slug}"]
  Home -->|Click cart| Cart
  PWA["Share from store"] --> Target["/share-target"]
  Target -->|redirect| Home
```
