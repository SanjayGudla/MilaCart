import { redirect } from "next/navigation";
import { getCarts } from "@/lib/api";
import { ShareProductPicker } from "@/components/share-product-picker";

export default async function AddSharedProductPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const { url } = await searchParams;

  if (!url || !/^https?:\/\//i.test(url)) {
    redirect("/");
  }

  let carts: Awaited<ReturnType<typeof getCarts>>["carts"] = [];
  try {
    const response = await getCarts();
    carts = response.carts;
  } catch {
    carts = [];
  }

  return (
    <main className="container">
      <ShareProductPicker productUrl={url} carts={carts} />
    </main>
  );
}
