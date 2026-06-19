"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ApiCartItem } from "@/lib/api";
import { deleteCartItem, outboundUrl, refreshCartItem } from "@/lib/api";
import { ProductThumb, ProductTitle } from "@/components/product-thumb";
import { formatPrice, groupItemsByStore, storeLabel } from "@/lib/cart";

export function CartItems({
  cartId,
  items: initialItems,
}: {
  cartId: string;
  items: ApiCartItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const groups = groupItemsByStore(items);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  function updateItem(updated: ApiCartItem) {
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
  }

  async function refreshOne(itemId: string) {
    setRefreshingId(itemId);
    setError(null);
    try {
      const { item } = await refreshCartItem(cartId, itemId);
      updateItem(item);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refresh item");
    } finally {
      setRefreshingId(null);
    }
  }

  async function refreshAll() {
    setRefreshingAll(true);
    setError(null);
    try {
      for (const item of items) {
        const { item: updated } = await refreshCartItem(cartId, item.id);
        updateItem(updated);
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refresh items");
    } finally {
      setRefreshingAll(false);
    }
  }

  async function removeItem(itemId: string, title: string) {
    const label = title.length > 60 ? `${title.slice(0, 60)}...` : title;
    const confirmed = window.confirm(`Remove "${label}" from this cart?`);
    if (!confirmed) return;

    setDeletingId(itemId);
    setError(null);
    try {
      await deleteCartItem(cartId, itemId);
      setItems((current) => current.filter((item) => item.id !== itemId));
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete item");
    } finally {
      setDeletingId(null);
    }
  }

  const isBusy = refreshingAll || refreshingId !== null || deletingId !== null;

  if (items.length === 0) {
    return <div className="card empty">No items yet. Add a product URL above.</div>;
  }

  return (
    <>
      <div className="card cart-toolbar">
        <div className="cart-row">
          <span className="muted">{items.length} items</span>
          <button
            className="btn btn-secondary btn-small"
            type="button"
            disabled={isBusy}
            onClick={refreshAll}
          >
            {refreshingAll ? "Refreshing all..." : "Refresh all details"}
          </button>
        </div>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {[...groups.entries()].map(([storeId, storeItems]) => (
        <div key={storeId} className="card store-section">
          <h3>{storeLabel(storeId)}</h3>
          {storeItems.map((item) => (
            <div key={item.id} className="item-row">
              <ProductThumb
                storeId={item.storeId}
                imageUrl={item.imageUrl}
                title={item.title}
              />
              <div>
                <ProductTitle title={item.title} />
                <div className="muted" style={{ fontSize: "0.9rem" }}>
                  Qty {item.quantity}
                  {item.priceAmount != null
                    ? ` · ${formatPrice(item.priceAmount, item.priceCurrency ?? "INR")}`
                    : ""}
                </div>
              </div>
              <div className="item-actions">
                <button
                  className="btn btn-secondary btn-small"
                  type="button"
                  disabled={isBusy || refreshingId === item.id}
                  onClick={() => refreshOne(item.id)}
                  title="Refresh title, image, and price"
                >
                  {refreshingId === item.id ? "..." : "↻"}
                </button>
                <button
                  className="btn btn-danger btn-small"
                  type="button"
                  disabled={isBusy || deletingId === item.id}
                  onClick={() => removeItem(item.id, item.title)}
                  title="Remove item"
                >
                  {deletingId === item.id ? "..." : "✕"}
                </button>
                <a
                  className="btn btn-secondary btn-small"
                  href={outboundUrl(item.id)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buy
                </a>
              </div>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
