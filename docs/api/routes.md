# API Routes

Base URL: `{API_URL}` (default `http://localhost:3001`)

## Carts

### List carts

```http
GET /api/carts?ownerId={optional}
```

**Response:** `{ carts: ApiCart[] }`

### Create cart

```http
POST /api/carts
Content-Type: application/json

{
  "name": "Wedding shopping",
  "description": "Optional note",
  "ownerId": "optional — unused in MVP"
}
```

**Response:** `{ cart: ApiCart }`

### Get cart

```http
GET /api/carts/:id
```

**Response:** `{ cart: ApiCart }` — includes `items[]`

### Delete cart

```http
DELETE /api/carts/:id
```

**Response:** `{ success: true }`

## Share (public read)

### Get shared cart

```http
GET /api/share/:slug
```

**Response:** `{ cart: ApiCart }` — same shape as get cart, accessed by `shareSlug`

## Cart items

### Add item

```http
POST /api/carts/:cartId/items
Content-Type: application/json

{
  "productUrl": "https://www.amazon.in/dp/B0GPLCBRQC",
  "quantity": 1,
  "notes": "Blue, size M"
}
```

Resolves the URL server-side before persisting.

**Response:** `{ item: ApiCartItem }`

### Refresh item metadata

```http
POST /api/carts/:cartId/items/:itemId/refresh
```

Re-fetches product metadata. Uses [merge logic](services.md#merge-resolved) to preserve good existing data.

**Response:** `{ item: ApiCartItem }`

!!! note "Empty body"
    Do not send `Content-Type: application/json` with an empty body — Fastify returns 400.

### Delete item

```http
DELETE /api/carts/:cartId/items/:itemId
```

**Response:** `{ success: true }`

## Resolve

### Resolve URL (no persist)

```http
POST /api/resolve
Content-Type: application/json

{
  "url": "https://www.amazon.in/dp/B0GPLCBRQC"
}
```

**Response:** `{ product: ResolvedProduct }`

Useful for debugging adapters without creating cart items.

## Plugins

### List plugins

```http
GET /api/plugins
```

**Response:**

```json
{
  "plugins": [
    {
      "id": "amazon",
      "name": "Amazon India",
      "enabled": true,
      "domains": ["amazon.in", "amazon.com", "amzn.in"]
    }
  ]
}
```

## Redirect

### Affiliate outbound redirect

```http
GET /r/:itemId
```

**Response:** `302` redirect to store URL with affiliate params.

Records an `OutboundClick` before redirecting.

## Response types

### ApiCart

```typescript
interface ApiCart {
  id: string;
  name: string;
  description?: string | null;
  shareSlug: string;
  createdAt: string;      // ISO 8601
  updatedAt: string;
  items?: ApiCartItem[];
  _count?: { items: number };
}
```

### ApiCartItem

```typescript
interface ApiCartItem {
  id: string;
  cartId: string;
  storeId: string;
  productUrl: string;
  canonicalUrl: string;
  title: string;
  imageUrl?: string | null;
  priceAmount?: number | null;
  priceCurrency?: string | null;
  quantity: number;
  notes?: string | null;
  status: string;
}
```

## Validation

All request bodies are validated with **Zod** schemas in route handlers. Invalid input returns `400` with an error message.
