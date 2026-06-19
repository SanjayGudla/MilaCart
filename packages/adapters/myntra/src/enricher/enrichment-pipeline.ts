import type { ParsedProduct, ResolvedProduct } from "@milacart/core";
import type { ResolveContext } from "@milacart/core";
import { fetchMyntraHtml, isBlockedHtml } from "../fetcher.js";
import { titleFromUrlSlug } from "../product-id.js";
import { enrichFromHtml } from "./metadata-from-html.js";

export async function enrichMyntraProduct(
  parsed: ParsedProduct,
  inputUrl: string,
  ctx?: ResolveContext,
): Promise<ResolvedProduct> {
  const slugTitle = titleFromUrlSlug(inputUrl);
  let title = slugTitle ?? `Myntra product ${parsed.externalProductId}`;
  let imageUrl: string | undefined;
  let priceAmount: number | undefined;

  const html =
    (await fetchMyntraHtml(inputUrl)) ??
    (await fetchMyntraHtml(parsed.canonicalUrl)) ??
    (ctx?.fetchHtml ? await ctx.fetchHtml(inputUrl).catch(() => null) : null);

  if (html && !isBlockedHtml(html)) {
    const enriched = enrichFromHtml(html);
    title = enriched.title ?? slugTitle ?? title;
    imageUrl = enriched.imageUrl;
    priceAmount = enriched.priceAmount;
  }

  return {
    ...parsed,
    title,
    imageUrl,
    priceAmount,
    priceCurrency: "INR",
  };
}
