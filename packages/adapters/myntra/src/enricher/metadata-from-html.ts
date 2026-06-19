import { normalizeMyntraImageUrl } from "../product-id.js";

export interface MyntraMetadata {
  title?: string;
  imageUrl?: string;
  priceAmount?: number;
}

export function enrichFromHtml(html: string): MyntraMetadata {
  const pdpName = html.match(/"pdpData"\s*:\s*\{[^}]*"name"\s*:\s*"([^"]+)"/)?.[1];
  const ogTitle = extractMeta(html, "og:title");
  const title =
    pdpName ??
    (ogTitle ? cleanMyntraTitle(ogTitle) : undefined) ??
    extractTitleTag(html);

  const imageUrl = extractMeta(html, "og:image") ?? extractEmbeddedImage(html);

  const discounted = html.match(/"discounted"\s*:\s*([0-9.]+)/)?.[1];
  const mrp = html.match(/"mrp"\s*:\s*([0-9.]+)/)?.[1];
  const priceText = discounted ?? mrp;
  const priceAmount = priceText ? Number.parseFloat(priceText) : undefined;

  return {
    title: title ? decodeHtmlEntities(title) : undefined,
    imageUrl: imageUrl ? normalizeMyntraImageUrl(imageUrl) : undefined,
    priceAmount: Number.isFinite(priceAmount) ? priceAmount : undefined,
  };
}

function cleanMyntraTitle(value: string): string {
  return value
    .replace(/^Buy\s+/i, "")
    .replace(/\s*-\s*-\s*Apparel for Men.*$/i, "")
    .replace(/\s*-\s*Innerwear.*$/i, "")
    .replace(/\s*-\s*Myntra\s*$/i, "")
    .trim();
}

function extractEmbeddedImage(html: string): string | undefined {
  const patterns = [
    /"searchImage"\s*:\s*"([^"]+)"/i,
    /"imageURL"\s*:\s*"([^"]+)"/i,
    /(https:\/\/assets\.myntassets\.com\/[^"'\s]+)/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }

  return undefined;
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
