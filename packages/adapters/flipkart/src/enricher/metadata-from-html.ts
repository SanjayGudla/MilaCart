import { normalizeFlipkartImageUrl } from "./metadata-from-rome.js";

export interface FlipkartMetadata {
  title?: string;
  imageUrl?: string;
  priceAmount?: number;
}

/**
 * Fallback enrichment path: parse Open Graph and embedded JSON from HTML.
 */
export function enrichFromHtml(html: string): FlipkartMetadata {
  const title =
    extractMeta(html, "og:title") ??
    extractJsonLdField(html, "name") ??
    extractTitleTag(html);

  const imageUrl =
    extractMeta(html, "og:image") ??
    extractJsonLdImage(html) ??
    extractFlipkartImage(html);

  const normalizedImage = imageUrl
    ? normalizeFlipkartImageUrl(decodeHtmlEntities(imageUrl))
    : undefined;

  const priceText =
    extractMeta(html, "product:price:amount") ??
    extractJsonLdField(html, "price") ??
    extractFlipkartPrice(html);

  const priceAmount = priceText ? Number.parseFloat(priceText) : undefined;

  return {
    title: title ? decodeHtmlEntities(title) : undefined,
    imageUrl: normalizedImage,
    priceAmount: Number.isFinite(priceAmount) ? priceAmount : undefined,
  };
}

function extractMeta(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

function extractJsonLdField(html: string, field: string): string | undefined {
  const blocks = html.matchAll(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );

  for (const block of blocks) {
    try {
      const data = JSON.parse(block[1] ?? "") as Record<string, unknown>;
      const value = data[field];
      if (typeof value === "string" && value.trim()) return value;
      if (field === "price" && data.offers && typeof data.offers === "object") {
        const offers = data.offers as Record<string, unknown>;
        if (typeof offers.price === "string") return offers.price;
        if (typeof offers.price === "number") return String(offers.price);
      }
    } catch {
      // continue
    }
  }

  return undefined;
}

function extractJsonLdImage(html: string): string | undefined {
  const blocks = html.matchAll(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );

  for (const block of blocks) {
    try {
      const data = JSON.parse(block[1] ?? "") as Record<string, unknown>;
      const image = data.image;
      if (typeof image === "string") return image;
      if (Array.isArray(image) && typeof image[0] === "string") return image[0];
    } catch {
      // continue
    }
  }

  return undefined;
}

function extractFlipkartImage(html: string): string | undefined {
  const patterns = [
    /"imageUrl"\s*:\s*"([^"]+)"/i,
    /"url"\s*:\s*"(https:\/\/rukminim[^"]+)"/i,
    /(https:\/\/rukminim\d+\.flixcart\.com\/image\/[^"'\s]+)/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return unescapeJsonString(match[1]);
  }

  return undefined;
}

function extractFlipkartPrice(html: string): string | undefined {
  const patterns = [
    /"sellingPrice"\s*:\s*([0-9.]+)/i,
    /"finalPrice"\s*:\s*([0-9.]+)/i,
    /"price"\s*:\s*([0-9.]+)/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }

  return undefined;
}

function extractTitleTag(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = match?.[1]?.trim();
  if (!title || (/flipkart\.com/i.test(title) && /price in india/i.test(title))) {
    return title
      ?.replace(/\s*Price in India.*$/i, "")
      .replace(/\s*-\s*Flipkart\.com\s*$/i, "")
      .trim();
  }
  return title;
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
