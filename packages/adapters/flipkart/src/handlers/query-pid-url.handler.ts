import type { SyncProductUrlParser } from "@milacart/core";
import { hostnameMatches, normalizeUrl } from "@milacart/core";
import { canonicalFlipkartUrl, extractPid } from "../product-id.js";
import { FLIPKART_DOMAINS, PLUGIN_ID } from "../constants.js";

/**
 * Minimal Flipkart URLs that only carry ?pid= without SEO path.
 *
 * Example:
 * https://www.flipkart.com/product?pid=SHIHKJD6ARHEZGKQ
 */
export const queryPidUrlHandler: SyncProductUrlParser = {
  id: "flipkart.query-pid-url",
  description: "Flipkart URLs with only a pid query parameter",

  canHandle(url: string): boolean {
    if (!hostnameMatches(url, FLIPKART_DOMAINS)) return false;
    try {
      const parsed = normalizeUrl(url);
      return Boolean(parsed.searchParams.get("pid")) && !parsed.pathname.includes("/p/");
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
