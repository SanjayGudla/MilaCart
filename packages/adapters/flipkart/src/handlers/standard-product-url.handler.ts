import type { SyncProductUrlParser } from "@milacart/core";
import { hostnameMatches, normalizeUrl } from "@milacart/core";
import { canonicalFlipkartUrl, extractPid } from "../product-id.js";
import { FLIPKART_DOMAINS, PLUGIN_ID } from "../constants.js";

/**
 * Full Flipkart SEO product URLs with /p/ path segments.
 *
 * Example:
 * https://www.flipkart.com/kamdhenu-art-craft-.../p/itm6bccf078e2c16?pid=SHIHKJD6ARHEZGKQ
 */
export const standardProductUrlHandler: SyncProductUrlParser = {
  id: "flipkart.standard-product-url",
  description: "Full Flipkart SEO product URLs with /slug/p/itm... paths",

  canHandle(url: string): boolean {
    if (!hostnameMatches(url, FLIPKART_DOMAINS)) return false;
    try {
      return normalizeUrl(url).pathname.includes("/p/");
    } catch {
      return false;
    }
  },

  tryParse(url: string) {
    const pid = extractPid(url);
    if (!pid) return null;

    return {
      storeId: PLUGIN_ID,
      canonicalUrl: canonicalFlipkartUrl(url, pid),
      externalProductId: pid,
    };
  },
};
