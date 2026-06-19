import { notFound } from "next/navigation";
import { getSharedCart } from "@/lib/api";
import { ProductThumb, ProductTitle } from "@/components/product-thumb";
import { formatPrice, groupItemsByStore, storeLabel } from "@/lib/cart";

export default async function SharePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let cart: Awaited<ReturnType<typeof getSharedCart>>["cart"] | null = null;
  try {
    const response = await getSharedCart(slug);
    cart = response.cart;
  } catch {
    notFound();
  }

  const groups = groupItemsByStore(cart.items ?? []);

  return (
    <main className="container">
      <section className="hero">
        <p className="badge">Shared cart</p>
        <h1>{cart.name}</h1>
        {cart.description ? <p>{cart.description}</p> : null}
      </section>

      <section className="stack">
        {groups.size === 0 ? (
          <div className="card empty">This cart is empty.</div>
        ) : (
          [...groups.entries()].map(([storeId, items]) => (
            <div key={storeId} className="card store-section">
              <h3>{storeLabel(storeId)}</h3>
              {items.map((item) => (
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
                  <a
                    className="btn btn-secondary"
                    href={`/r/${item.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Buy
                  </a>
                </div>
              ))}
            </div>
          ))
        )}
      </section>

      <p className="disclosure">
        Some links may be affiliate links. MilaCart may earn a commission if you buy through them.
      </p>
    </main>
  );
}
