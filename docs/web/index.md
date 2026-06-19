# Web App

**Package:** `@milacart/web`  
**Framework:** Next.js 15 (App Router)  
**Default URL:** `http://localhost:3000`

## Documents

| Page | Content |
|------|---------|
| [Pages and routes](pages-and-routes.md) | App Router structure |
| [Components](components.md) | UI components |
| [PWA and share target](pwa-and-share-target.md) | Installable app + mobile share |

## Architecture

```mermaid
graph TB
  subgraph Server Components
    Home["page.tsx"]
    CartPage["carts/[id]/page.tsx"]
    SharePage["share/[slug]/page.tsx"]
  end

  subgraph Client Components
    Forms["CreateCartForm, AddItemForm"]
    Lists["CartList, CartItems"]
    Thumb["ProductThumb"]
  end

  subgraph lib
    API["lib/api.ts"]
    Cart["lib/cart.ts"]
  end

  Home --> API
  CartPage --> API
  SharePage --> API
  Forms --> API
  Lists --> API
  CartPage --> Forms
  CartPage --> Lists
```

## Key decisions

- **Server components** for initial data fetch (carts list, cart detail, share page)
- **Client components** for forms, delete buttons, refresh actions
- **No component library** — custom CSS in `globals.css`
- **Direct API calls** from client — proxied through Next.js rewrites (same origin, no CORS issues)

## API client

All HTTP calls go through `apps/web/src/lib/api.ts`.

- **Browser:** same-origin paths like `/api/carts` (proxied to the API via `next.config.mjs`)
- **Server components:** `API_URL` env var (default `http://localhost:3001`)

All fetches use `cache: "no-store"` — cart data is always fresh.

## Styling

`apps/web/src/app/globals.css`:

- CSS custom properties for colors and spacing
- Serif typography (Iowan Old Style / Palatino)
- Card-based mobile-first layout
- Theme color `#c45c26` (matches PWA manifest)

## Next.js config

`apps/web/next.config.mjs` transpiles `@milacart/core` for shared types.
