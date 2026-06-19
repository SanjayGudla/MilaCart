"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addCartItem } from "@/lib/api";

export function AddItemForm({ cartId }: { cartId: string }) {
  const router = useRouter();
  const [productUrl, setProductUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await addCartItem(cartId, productUrl.trim(), 1, notes.trim() || undefined);
      setProductUrl("");
      setNotes("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add item");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <strong>Add product</strong>
      <p className="muted" style={{ margin: 0 }}>
        Paste or share a product link from Amazon, Flipkart, or Myntra.
      </p>
      <label>
        Product URL
        <input
          className="input"
          type="url"
          placeholder="https://www.flipkart.com/..."
          value={productUrl}
          onChange={(e) => setProductUrl(e.target.value)}
          required
        />
      </label>
      <label>
        Note (optional)
        <input
          className="input"
          placeholder="Blue, size M"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="btn" type="submit" disabled={loading || !productUrl.trim()}>
        {loading ? "Adding..." : "Add to cart"}
      </button>
    </form>
  );
}
