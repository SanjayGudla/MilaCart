"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteCart } from "@/lib/api";

export function DeleteCartButton({
  cartId,
  cartName,
}: {
  cartId: string;
  cartName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    const confirmed = window.confirm(
      `Delete "${cartName}"? This will remove all items in the cart.`,
    );
    if (!confirmed) return;

    setLoading(true);
    setError(null);
    try {
      await deleteCart(cartId);
      router.push("/");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete cart");
      setLoading(false);
    }
  }

  return (
    <div className="delete-cart">
      <button
        className="btn btn-danger"
        type="button"
        disabled={loading}
        onClick={onDelete}
      >
        {loading ? "Deleting..." : "Delete cart"}
      </button>
      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
