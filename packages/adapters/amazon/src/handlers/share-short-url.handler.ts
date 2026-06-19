import type { AsyncProductUrlExpander } from "@milacart/core";
import { hostnameMatches } from "@milacart/core";
import { canonicalAmazonUrl, extractAsin, extractAsinFromHtml } from "../asin.js";
import { AMAZON_SHARE_SHORT_DOMAINS } from "../constants.js";
import { followAmazonRedirect } from "../fetcher.js";

function extractMeta(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

/**
 * Handles Amazon share short links copied from the mobile app.
 *
 * Examples:
 * - https://amzn.in/d/05UwdtqM
 * - https://a.co/d/xxxx
 * - https://amzn.to/xxxx
 *
 * These must be expanded via redirect before ASIN parsing.
 */
export const shareShortUrlHandler: AsyncProductUrlExpander = {
  id: "amazon.share-short-url",
  description: "Amazon mobile share short links (amzn.in, amzn.to, a.co)",

  canHandle(url: string): boolean {
    if (extractAsin(url)) return false;
    return hostnameMatches(url, AMAZON_SHARE_SHORT_DOMAINS);
  },

  async expand(url: string): Promise<string> {
    const response = await followAmazonRedirect(url);

    if (response.url && extractAsin(response.url)) {
      return response.url;
    }

    const html = await response.text();
    const ogUrl = extractMeta(html, "og:url");
    if (ogUrl && extractAsin(ogUrl)) return ogUrl;

    const asin = extractAsinFromHtml(html);
    if (asin) return canonicalAmazonUrl(asin);

    throw new Error(`Could not expand Amazon short URL: ${url}`);
  },
};
