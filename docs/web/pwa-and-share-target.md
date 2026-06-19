# PWA and Share Target

MilaCart is a **Progressive Web App** with Web Share Target support for receiving product links from other apps.

## Manifest

**File:** `apps/web/public/manifest.webmanifest`

| Field | Value |
|-------|-------|
| `name` | MilaCart |
| `short_name` | MilaCart |
| `display` | `standalone` |
| `theme_color` | `#c45c26` |
| `background_color` | `#f7f4ef` |
| `start_url` | `/` |

Linked in `layout.tsx` via `metadata.manifest`.

## Web Share Target

```json
{
  "share_target": {
    "action": "/share-target",
    "method": "GET",
    "params": {
      "title": "title",
      "text": "text",
      "url": "url"
    }
  }
}
```

When a user shares from Amazon/Flipkart to MilaCart (installed PWA), the OS opens:

```
GET /share-target?url=https://...
```

## Full flow (implemented)

```mermaid
sequenceDiagram
  participant Store as Amazon/Flipkart app
  participant OS as Phone OS
  participant Target as /share-target
  participant Add as /add
  participant API as API
  participant Cart as /carts/{id}

  Store->>OS: User taps Share → MilaCart
  OS->>Target: GET /share-target?url=...
  Target->>Add: Redirect /add?url=...
  Add->>API: POST /api/resolve (preview)
  Note over Add: User picks cart or creates new
  Add->>API: POST /api/carts/:id/items
  Add->>Cart: Redirect to cart page
```

### Step 1 — `/share-target`

**File:** `apps/web/src/app/share-target/page.tsx`

Extracts product URL from `url`, `text`, or `title` query params, then redirects to:

```
/add?url={encodedProductUrl}
```

Legacy `/?share=` on the homepage also redirects to `/add?url=...`.

### Step 2 — `/add`

**File:** `apps/web/src/app/add/page.tsx`  
**Component:** `ShareProductPicker`

1. Validates `url` query param (must be `http(s)`)
2. Loads existing carts
3. Previews product (title, image, price) via `POST /api/resolve`
4. User **adds to existing cart** or **creates new cart & adds**
5. Redirects to `/carts/{id}`

## Installing the PWA

### Requirements

- **HTTPS** in production (Vercel provides this)
- `localhost` works for desktop testing
- Chrome Android for best share-sheet support

### Steps (production)

1. Open your deployed MilaCart URL
2. Browser menu → **Add to Home Screen** / **Install app**
3. In Amazon or Flipkart → **Share** → **MilaCart**

### Local testing on phone

1. Use your computer's LAN IP (e.g. `http://192.168.1.10:3000`)
2. Set `CORS_ORIGIN` and `NEXT_PUBLIC_API_URL` to match (see [Environment variables](../configuration/environment-variables.md))
3. Add to Home Screen from that URL

## Paste flow (no PWA)

The same `/add` page can be opened manually:

```
/add?url=https://www.amazon.in/dp/B0GPLCBRQC
```

The primary cart UI still supports pasting URLs directly on `/carts/{id}`.

## Share cart with friends (different feature)

Sharing **your cart** with others uses `/share/{shareSlug}` — not the PWA share target. See [Carts and sharing](../concepts/carts-and-sharing.md).

On the cart page, use **Copy link** (`ShareLinkCopy` component) to copy the public share URL.

## Notes

- No service worker yet — manifest-only PWA (sufficient for share target on Chromium)
- iOS Safari has limited Web Share Target support compared to Android Chrome
- Affiliate tags on Buy links are optional — redirect works without them
