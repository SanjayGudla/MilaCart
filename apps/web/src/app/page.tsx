import { redirect } from "next/navigation";
import { getCarts } from "@/lib/api";
import { CartList } from "./cart-list";
import { CreateCartForm } from "./create-cart-form";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ share?: string }>;
}) {
  const params = await searchParams;
  if (params.share && /^https?:\/\//i.test(params.share)) {
    redirect(`/add?url=${encodeURIComponent(params.share)}`);
  }

  let carts: Awaited<ReturnType<typeof getCarts>>["carts"] = [];
  let error: string | null = null;

  try {
    const response = await getCarts();
    carts = response.carts;
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load carts";
  }

  return (
    <main className="container">
      <section className="hero">
        <p className="badge">MilaCart</p>
        <h1>Shop together, from anywhere.</h1>
        <p>Create named carts, add products from any store, and share one link.</p>
      </section>

      <section className="stack">
        <div className="card">
          <CreateCartForm />
        </div>

        <div className="card">
          <div className="cart-row">
            <strong>Your carts</strong>
            <span className="muted">{carts.length}</span>
          </div>

          {error ? <p className="empty error">{error}</p> : null}

          {!error && carts.length === 0 ? (
            <p className="empty">No carts yet. Create your first one above.</p>
          ) : null}

          {!error && carts.length > 0 ? <CartList carts={carts} /> : null}
        </div>
      </section>
    </main>
  );
}
