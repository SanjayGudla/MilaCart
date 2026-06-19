import { normalizeUrl } from "@milacart/core";

const ASIN_PATTERN = /[A-Z0-9]{10}/i;

export function extractAsin(url: string): string | null {
  try {
    const path = normalizeUrl(url).pathname;

    const dpMatch = path.match(/\/dp\/([A-Z0-9]{10})/i);
    if (dpMatch?.[1]) return dpMatch[1].toUpperCase();

    const gpMatch = path.match(/\/gp\/product\/([A-Z0-9]{10})/i);
    if (gpMatch?.[1]) return gpMatch[1].toUpperCase();

    return null;
  } catch {
    return null;
  }
}

export function extractAsinFromHtml(html: string): string | null {
  const match = html.match(new RegExp(`/dp/(${ASIN_PATTERN.source})`, "i"));
  return match?.[1]?.toUpperCase() ?? null;
}

export function canonicalAmazonUrl(asin: string): string {
  return `https://www.amazon.in/dp/${asin}`;
}
