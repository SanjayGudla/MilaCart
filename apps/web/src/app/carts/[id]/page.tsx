import Link from "next/link";
import { notFound } from "next/navigation";
import { getCart } from "@/lib/api";
import { ShareLinkCopy } from "@/components/share-link-copy";
import { AddItemForm } from "./add-item-form";
import { CartItems } from "./cart-items";
import { DeleteCartButton } from "./delete-cart-button";

export default async function CartPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let cart: Awaited<ReturnType<typeof getCart>>["cart"] | null = null;
  try {
    const response = await getCart(id);
    cart = response.cart;
  } catch {
    notFound();
  }

  const items = cart.items ?? [];

  return (
    <main className="container">
      <p>
        <Link href="/" className="muted">
          ← All carts
        </Link>
      </p>

      <section className="hero">
        <p className="badge">{cart.name}</p>
        <h1>{cart.name}</h1>
        {cart.description ? <p>{cart.description}</p> : null}
        <ShareLinkCopy shareSlug={cart.shareSlug} />
        <DeleteCartButton cartId={cart.id} cartName={cart.name} />
      </section>

      <section className="stack">
        <div className="card">
          <AddItemForm cartId={cart.id} />
        </div>

        <CartItems cartId={cart.id} items={items} />
      </section>
    </main>
  );
}
