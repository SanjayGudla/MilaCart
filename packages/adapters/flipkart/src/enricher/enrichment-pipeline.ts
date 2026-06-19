import type { ParsedProduct, ResolvedProduct } from "@milacart/core";
import type { ResolveContext } from "@milacart/core";
import { fetchViaSocialCrawler, isBlockedHtml } from "../fetcher.js";
import {
  extractPageUri,
  priceFromUrlCtx,
  titleFromUrlSlug,
} from "../product-id.js";
import { enrichFromHtml } from "./metadata-from-html.js";
import { enrichFromRomeApi } from "./metadata-from-rome.js";

export async function enrichFlipkartProduct(
  parsed: ParsedProduct,
  inputUrl: string,
  ctx?: ResolveContext,
): Promise<ResolvedProduct> {
  const slugTitle = titleFromUrlSlug(inputUrl);
  const ctxPrice = priceFromUrlCtx(inputUrl);

  let title = slugTitle ?? `Flipkart product ${parsed.externalProductId}`;
  let imageUrl: string | undefined;
  let priceAmount: number | undefined = ctxPrice;

  const rome = await enrichFromRomeApi(extractPageUri(inputUrl));
  if (rome) {
    title = rome.title ?? slugTitle ?? title;
    imageUrl = rome.imageUrl;
    priceAmount = rome.priceAmount ?? ctxPrice;
  }

  if (!imageUrl || !rome?.title) {
    const html =
      (await fetchViaSocialCrawler(inputUrl)) ??
      (ctx?.fetchHtml ? await ctx.fetchHtml(inputUrl).catch(() => null) : null);

    if (html && !isBlockedHtml(html)) {
      const fromHtml = enrichFromHtml(html);
      title = fromHtml.title ?? rome?.title ?? slugTitle ?? title;
      imageUrl = imageUrl ?? fromHtml.imageUrl;
      priceAmount = priceAmount ?? fromHtml.priceAmount;
    }
  }

  return {
    ...parsed,
    title,
    imageUrl,
    priceAmount,
    priceCurrency: "INR",
  };
}
