"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ApiCart } from "@/lib/api";
import { deleteCart } from "@/lib/api";

export function CartList({ carts: initialCarts }: { carts: ApiCart[] }) {
  const router = useRouter();
  const [carts, setCarts] = useState(initialCarts);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function removeCart(cart: ApiCart, event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    const confirmed = window.confirm(
      `Delete "${cart.name}"? This will remove all items in the cart.`,
    );
    if (!confirmed) return;

    setDeletingId(cart.id);
    setError(null);
    try {
      await deleteCart(cart.id);
      setCarts((current) => current.filter((c) => c.id !== cart.id));
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete cart");
    } finally {
      setDeletingId(null);
    }
  }

  if (carts.length === 0) {
    return <p className="empty">No carts yet. Create your first one above.</p>;
  }

  return (
    <>
      {error ? <p className="empty error">{error}</p> : null}
      {carts.map((cart) => (
        <div key={cart.id} className="cart-row cart-row-linked">
          <Link href={`/carts/${cart.id}`} className="cart-row-main">
            <div>
              <div>{cart.name}</div>
              <div className="muted" style={{ fontSize: "0.9rem" }}>
                {cart._count?.items ?? cart.items?.length ?? 0} items
              </div>
            </div>
            <span aria-hidden>→</span>
          </Link>
          <button
            className="btn btn-danger btn-small"
            type="button"
            disabled={deletingId === cart.id}
            onClick={(event) => removeCart(cart, event)}
            title="Delete cart"
          >
            {deletingId === cart.id ? "..." : "✕"}
          </button>
        </div>
      ))}
    </>
  );
}
