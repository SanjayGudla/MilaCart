import { normalizeUrl } from "@milacart/core";

export function extractProductId(url: string): string | null {
  try {
    const parsed = normalizeUrl(url);
    const match = parsed.pathname.match(/\/(\d+)(?:\/buy)?\/?$/i);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

export function canonicalMyntraUrl(url: string, productId: string): string {
  try {
    const parsed = normalizeUrl(url);
    const pathMatch = parsed.pathname.match(/^(.+\/\d+)(?:\/buy)?\/?$/i);
    if (pathMatch?.[1]) {
      return `https://www.myntra.com${pathMatch[1]}/buy`;
    }
    return `https://www.myntra.com/${productId}/buy`;
  } catch {
    return `https://www.myntra.com/${productId}/buy`;
  }
}

export function titleFromUrlSlug(url: string): string | undefined {
  try {
    const parsed = normalizeUrl(url);
    const match = parsed.pathname.match(/\/([^/]+)\/(\d+)(?:\/buy)?\/?$/i);
    if (!match?.[1]) return undefined;

    return match[1]
      .split("-")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  } catch {
    return undefined;
  }
}

export function normalizeMyntraImageUrl(url: string): string {
  const decoded = url
    .replace(/\\u002F/g, "/")
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&");

  if (decoded.startsWith("http://")) {
    return `https://${decoded.slice(7)}`;
  }

  return decoded;
}
