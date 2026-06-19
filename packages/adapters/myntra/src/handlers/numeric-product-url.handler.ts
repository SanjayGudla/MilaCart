import type { SyncProductUrlParser } from "@milacart/core";
import { hostnameMatches, normalizeUrl } from "@milacart/core";
import { canonicalMyntraUrl, extractProductId } from "../product-id.js";
import { MYNTRA_DOMAINS, PLUGIN_ID } from "../constants.js";

/**
 * Minimal Myntra URLs with only numeric style id.
 *
 * Example:
 * https://www.myntra.com/21456060/buy
 *
 * Note: these often 404 on fetch, but identity can still be parsed.
 */
export const numericProductUrlHandler: SyncProductUrlParser = {
  id: "myntra.numeric-product-url",
  description: "Myntra URLs with only /{styleId}/buy paths",

  canHandle(url: string): boolean {
    if (!hostnameMatches(url, MYNTRA_DOMAINS)) return false;
    try {
      const segments = normalizeUrl(url).pathname.split("/").filter(Boolean);
      return segments.length <= 2 && /^\d+$/.test(segments[0] ?? "");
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
