import type { SyncProductUrlParser } from "@milacart/core";
import { hostnameMatches } from "@milacart/core";
import { canonicalAmazonUrl, extractAsin } from "../asin.js";
import { AMAZON_STANDARD_DOMAINS, PLUGIN_ID } from "../constants.js";

/**
 * Handles full Amazon product URLs that already contain an ASIN.
 *
 * Examples:
 * - https://www.amazon.in/dp/B0GPLCBRQC
 * - https://www.amazon.in/gp/product/B0GPLCBRQC
 */
export const standardProductUrlHandler: SyncProductUrlParser = {
  id: "amazon.standard-product-url",
  description: "Full Amazon product URLs with /dp/ or /gp/product/ ASIN paths",

  canHandle(url: string): boolean {
    return hostnameMatches(url, AMAZON_STANDARD_DOMAINS);
  },

  tryParse(url: string) {
    const asin = extractAsin(url);
    if (!asin) return null;

    return {
      storeId: PLUGIN_ID,
      canonicalUrl: canonicalAmazonUrl(asin),
      externalProductId: asin,
    };
  },
};
