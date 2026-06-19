"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCart } from "@/lib/api";

export function CreateCartForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { cart } = await createCart(name.trim(), description.trim() || undefined);
      router.push(`/carts/${cart.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create cart");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={onSubmit}>
      <strong>Create a cart</strong>
      <label>
        Cart name
        <input
          className="input"
          placeholder="Clothes Cart"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={80}
        />
      </label>
      <label>
        Note (optional)
        <textarea
          className="textarea"
          placeholder="Need outfits for cousin wedding"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={300}
        />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="btn" type="submit" disabled={loading || !name.trim()}>
        {loading ? "Creating..." : "Create cart"}
      </button>
    </form>
  );
}
