import { normalizeUrl } from "@milacart/core";

export function extractPid(url: string): string | null {
  try {
    const parsed = normalizeUrl(url);
    const pid = parsed.searchParams.get("pid");
    if (pid) return pid;

    const pathMatch = parsed.pathname.match(/\/p\/[^/]+\/([^/?]+)/i);
    return pathMatch?.[1] ?? null;
  } catch {
    return null;
  }
}

export function canonicalFlipkartUrl(url: string, pid: string): string {
  try {
    const parsed = normalizeUrl(url);
    const pathMatch = parsed.pathname.match(/^(\/[^?]+\/p\/[^/]+)/i);
    if (pathMatch?.[1]) {
      return `https://www.flipkart.com${pathMatch[1]}?pid=${pid}`;
    }
    parsed.search = `?pid=${pid}`;
    return parsed.toString();
  } catch {
    return `https://www.flipkart.com/product?pid=${pid}`;
  }
}

export function titleFromUrlSlug(url: string): string | undefined {
  try {
    const parsed = normalizeUrl(url);
    const slugMatch = parsed.pathname.match(/^\/([^/]+)\/p\//i);
    if (!slugMatch?.[1]) return undefined;

    return slugMatch[1]
      .split("-")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  } catch {
    return undefined;
  }
}

export function extractPageUri(url: string): string {
  try {
    const parsed = normalizeUrl(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

export function priceFromUrlCtx(url: string): number | undefined {
  try {
    const parsed = normalizeUrl(url);
    const ctx = parsed.searchParams.get("ctx");
    if (!ctx) return undefined;
    const decoded = JSON.parse(atob(ctx)) as { displayPrice?: string };
    const price = Number.parseFloat(decoded.displayPrice ?? "");
    return Number.isFinite(price) ? price : undefined;
  } catch {
    return undefined;
  }
}
