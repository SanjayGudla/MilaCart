import type { SyncProductUrlParser } from "@milacart/core";
import { hostnameMatches, normalizeUrl } from "@milacart/core";
import { canonicalMyntraUrl, extractProductId } from "../product-id.js";
import { MYNTRA_DOMAINS, PLUGIN_ID } from "../constants.js";

/**
 * Full Myntra SEO product URLs with category/brand/slug path.
 *
 * Example:
 * https://www.myntra.com/innerwear-vests/zoiro/zoiro-men-striped-innerwear-tank-vests/21456060/buy
 */
export const seoProductUrlHandler: SyncProductUrlParser = {
  id: "myntra.seo-product-url",
  description: "Full Myntra SEO product URLs with category/brand/slug paths",

  canHandle(url: string): boolean {
    if (!hostnameMatches(url, MYNTRA_DOMAINS)) return false;
    try {
      const segments = normalizeUrl(url).pathname.split("/").filter(Boolean);
      const styleId = segments.at(-1) === "buy" ? segments.at(-2) : segments.at(-1);
      return segments.length >= 3 && /^\d+$/.test(styleId ?? "");
    } catch {
      return false;
    }
  },

  tryParse(url: string) {
    const productId = extractProductId(url);
    if (!productId) return null;

    return {
      storeId: PLUGIN_ID,
      canonicalUrl: canonicalMyntraUrl(url, productId),
      externalProductId: productId,
    };
  },
};
