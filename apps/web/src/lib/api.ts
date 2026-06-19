const SERVER_API_URL =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

function getApiBaseUrl(): string {
  if (typeof window !== "undefined") return "";
  return SERVER_API_URL;
}

export interface ApiCart {
  id: string;
  name: string;
  description?: string | null;
  shareSlug: string;
  createdAt: string;
  updatedAt: string;
  items?: ApiCartItem[];
  _count?: { items: number };
}

export interface ApiCartItem {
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

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const hasBody = init?.body != null && init.body !== "";

  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Network error";
    throw new Error(
      message === "Failed to fetch"
        ? "Could not reach the API. Check that the dev server is running."
        : message,
    );
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function getCarts() {
  return api<{ carts: ApiCart[] }>("/api/carts");
}

export function createCart(name: string, description?: string) {
  return api<{ cart: ApiCart }>("/api/carts", {
    method: "POST",
    body: JSON.stringify({ name, description }),
  });
}

export function getCart(id: string) {
  return api<{ cart: ApiCart }>(`/api/carts/${id}`);
}

export function getSharedCart(slug: string) {
  return api<{ cart: ApiCart }>(`/api/share/${slug}`);
}

export function addCartItem(
  cartId: string,
  productUrl: string,
  quantity = 1,
  notes?: string,
) {
  return api<{ item: ApiCartItem }>(`/api/carts/${cartId}/items`, {
    method: "POST",
    body: JSON.stringify({ productUrl, quantity, notes }),
  });
}

export function refreshCartItem(cartId: string, itemId: string) {
  return api<{ item: ApiCartItem }>(`/api/carts/${cartId}/items/${itemId}/refresh`, {
    method: "POST",
  });
}

export function deleteCart(id: string) {
  return api<{ success: true }>(`/api/carts/${id}`, {
    method: "DELETE",
  });
}

export function deleteCartItem(cartId: string, itemId: string) {
  return api<{ success: true }>(`/api/carts/${cartId}/items/${itemId}`, {
    method: "DELETE",
  });
}

export function getPlugins() {
  return api<{
    plugins: Array<{
      id: string;
      name: string;
      enabled: boolean;
      domains: string[];
    }>;
  }>("/api/plugins");
}

export function resolveProduct(url: string) {
  return api<{
    product: {
      storeId: string;
      canonicalUrl: string;
      title: string;
      imageUrl?: string | null;
      priceAmount?: number | null;
      priceCurrency?: string | null;
    };
  }>("/api/resolve", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export function outboundUrl(itemId: string) {
  const base = getApiBaseUrl();
  return base ? `${base}/r/${itemId}` : `/r/${itemId}`;
}

export function shareUrl(shareSlug: string) {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/share/${shareSlug}`;
  }
  return `/share/${shareSlug}`;
}
