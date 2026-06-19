import type { ParsedProduct, ResolvedProduct } from "@milacart/core";
import { fetchAmazonHtml } from "../fetcher.js";

export async function enrichAmazonProduct(
  parsed: ParsedProduct,
  fetchHtml: (url: string) => Promise<string> = fetchAmazonHtml,
): Promise<ResolvedProduct> {
  let title = `Amazon product ${parsed.externalProductId}`;
  let imageUrl: string | undefined;
  let priceAmount: number | undefined;

  try {
    const html = await fetchHtml(parsed.canonicalUrl);
    title = extractMeta(html, "og:title") ?? extractTitleTag(html) ?? title;
    imageUrl = extractAmazonImage(html);
    const priceText = extractMeta(html, "product:price:amount") ?? extractAmazonPrice(html);
    if (priceText) priceAmount = Number.parseFloat(priceText);
  } catch {
    // enrichment is best-effort
  }

  return {
    ...parsed,
    title,
    imageUrl,
    priceAmount,
    priceCurrency: "INR",
  };
}

function extractMeta(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, "i"),
    new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeHtmlEntities(match[1]);
  }
  return undefined;
}

function extractAmazonImage(html: string): string | undefined {
  const hiRes = html.match(/"hiRes"\s*:\s*"([^"]+)"/);
  if (hiRes?.[1]) return unescapeJsonString(hiRes[1]);

  const large = html.match(/"large"\s*:\s*"([^"]+)"/);
  if (large?.[1]) return unescapeJsonString(large[1]);

  const thumb = html.match(/"thumb"\s*:\s*"([^"]+)"/);
  if (thumb?.[1]) return unescapeJsonString(thumb[1]);

  const dynamic = html.match(/data-a-dynamic-image="([^"]+)"/);
  if (dynamic?.[1]) {
    const fromDynamic = parseDynamicImageAttribute(dynamic[1]);
    if (fromDynamic) return fromDynamic;
  }

  const ogImage = extractMeta(html, "og:image");
  if (ogImage && !isGenericAmazonShareImage(ogImage)) {
    return ogImage;
  }

  return undefined;
}

function parseDynamicImageAttribute(raw: string): string | undefined {
  const decoded = decodeHtmlEntities(raw);
  try {
    const images = JSON.parse(decoded) as Record<string, [number, number]>;
    const entries = Object.entries(images);
    if (entries.length === 0) return undefined;

    let bestUrl = entries[0]![0];
    let bestArea = 0;
    for (const [url, dims] of entries) {
      const area = (dims?.[0] ?? 0) * (dims?.[1] ?? 0);
      if (area > bestArea) {
        bestArea = area;
        bestUrl = url;
      }
    }
    return bestUrl;
  } catch {
    return undefined;
  }
}

function isGenericAmazonShareImage(url: string): boolean {
  return /share-icons|previewdoh|\/G\/01\//i.test(url);
}

function extractAmazonPrice(html: string): string | undefined {
  const priceBlock = html.match(/"priceAmount"\s*:\s*([0-9.]+)/);
  if (priceBlock?.[1]) return priceBlock[1];

  const apex = html.match(/"apexPriceToPay"\s*:\s*\{[^}]*"amount"\s*:\s*([0-9.]+)/);
  if (apex?.[1]) return apex[1];

  return undefined;
}

function extractTitleTag(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1]?.trim();
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function unescapeJsonString(value: string): string {
  return value
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\"/g, '"');
}
