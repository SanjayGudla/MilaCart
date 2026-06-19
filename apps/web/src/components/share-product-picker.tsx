"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ApiCart } from "@/lib/api";
import { addCartItem, createCart, resolveProduct } from "@/lib/api";
import { ProductThumb, ProductTitle } from "@/components/product-thumb";
import { formatPrice, storeLabel } from "@/lib/cart";

function truncateUrl(url: string, max = 72): string {
  if (url.length <= max) return url;
  return `${url.slice(0, max - 1)}…`;
}

export function ShareProductPicker({
  productUrl,
  carts: initialCarts,
}: {
  productUrl: string;
  carts: ApiCart[];
}) {
  const router = useRouter();
  const [carts, setCarts] = useState(initialCarts);
  const [busyCartId, setBusyCartId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newCartName, setNewCartName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    storeId: string;
    imageUrl?: string | null;
    priceAmount?: number | null;
    priceCurrency?: string | null;
  } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setPreviewLoading(true);
    resolveProduct(productUrl)
      .then(({ product }) => {
        if (!cancelled) {
          setPreview({
            title: product.title,
            storeId: product.storeId,
            imageUrl: product.imageUrl,
            priceAmount: product.priceAmount,
            priceCurrency: product.priceCurrency,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setPreview(null);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productUrl]);

  async function addToCart(cartId: string) {
    setBusyCartId(cartId);
    setError(null);
    try {
      await addCartItem(cartId, productUrl);
      router.push(`/carts/${cartId}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add product");
      setBusyCartId(null);
    }
  }

  async function createAndAdd(event: React.FormEvent) {
    event.preventDefault();
    const name = newCartName.trim();
    if (!name) return;

    setCreating(true);
    setError(null);
    try {
      const { cart } = await createCart(name);
      setCarts((current) => [cart, ...current]);
      await addCartItem(cart.id, productUrl);
      router.push(`/carts/${cart.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create cart");
      setCreating(false);
    }
  }

  const isBusy = busyCartId !== null || creating;

  return (
    <section className="stack">
      <section className="hero">
        <p className="badge">Add shared product</p>
        <h1>Add to a cart</h1>
        <p className="muted">Choose where to save this product link.</p>
      </section>

      <div className="card share-intake-product">
        {previewLoading ? (
          <p className="muted">Loading product details…</p>
        ) : preview ? (
          <div className="item-row">
            <ProductThumb
              storeId={preview.storeId}
              imageUrl={preview.imageUrl}
              title={preview.title}
            />
            <div>
              <div className="muted" style={{ fontSize: "0.85rem", marginBottom: 4 }}>
                {storeLabel(preview.storeId)}
              </div>
              <ProductTitle title={preview.title} />
              {preview.priceAmount != null ? (
                <div className="muted" style={{ fontSize: "0.9rem" }}>
                  {formatPrice(preview.priceAmount, preview.priceCurrency ?? "INR")}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="muted">Product link ready to add.</p>
        )}
        <code className="share-intake-url">{truncateUrl(productUrl)}</code>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {carts.length > 0 ? (
        <div className="card form-grid">
          <strong>Add to existing cart</strong>
          {carts.map((cart) => (
            <button
              key={cart.id}
              className="btn btn-secondary share-intake-cart-btn"
              type="button"
              disabled={isBusy}
              onClick={() => addToCart(cart.id)}
            >
              {busyCartId === cart.id ? "Adding…" : `Add to ${cart.name}`}
            </button>
          ))}
        </div>
      ) : null}

      <div className="card form-grid">
        <strong>{carts.length > 0 ? "Or create a new cart" : "Create a cart"}</strong>
        <form className="form-grid" onSubmit={createAndAdd}>
          <label>
            Cart name
            <input
              className="input"
              placeholder="Clothes Cart"
              value={newCartName}
              onChange={(e) => setNewCartName(e.target.value)}
              required
              maxLength={80}
              disabled={isBusy}
            />
          </label>
          <button className="btn" type="submit" disabled={isBusy || !newCartName.trim()}>
            {creating ? "Creating…" : "Create cart & add"}
          </button>
        </form>
      </div>
    </section>
  );
}
