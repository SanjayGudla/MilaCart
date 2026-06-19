import type {
  AffiliateContext,
  OutboundLink,
  PluginConfig,
  PluginFactory,
  ResolveContext,
  ResolvedProduct,
  StoreAdapterPlugin,
} from "@milacart/core";
import { hostnameMatches, stripQueryParams } from "@milacart/core";
import { canonicalAmazonUrl, extractAsin } from "./asin.js";
import { AMAZON_DOMAINS, PLUGIN_ID } from "./constants.js";
import { enrichAmazonProduct } from "./enricher/metadata-enricher.js";
import { fetchAmazonHtml } from "./fetcher.js";
import { standardProductUrlHandler } from "./handlers/standard-product-url.handler.js";
import { amazonUrlHandlers, resolveAmazonUrl } from "./handlers/url-pipeline.js";

export interface AmazonPluginConfig extends PluginConfig {
  affiliateTag?: string;
}

export function createAmazonPlugin(config: AmazonPluginConfig = {}): StoreAdapterPlugin {
  const affiliateTag = typeof config.affiliateTag === "string" ? config.affiliateTag : undefined;

  return {
    meta: {
      id: PLUGIN_ID,
      name: "Amazon",
      version: "0.1.0",
      domains: AMAZON_DOMAINS,
    },

    canHandle(url: string): boolean {
      return (
        hostnameMatches(url, AMAZON_DOMAINS) ||
        amazonUrlHandlers.detect(url) !== undefined
      );
    },

    parse(url: string) {
      return standardProductUrlHandler.tryParse(url);
    },

    async resolve(url: string, ctx?: ResolveContext): Promise<ResolvedProduct> {
      const { parsed } = await resolveAmazonUrl(url);
      const fetchHtml = ctx?.fetchHtml ?? fetchAmazonHtml;
      return enrichAmazonProduct(parsed, fetchHtml);
    },

    buildOutboundUrl(productUrl: string, ctx?: AffiliateContext): OutboundLink {
      const asin = extractAsin(productUrl);
      const base = asin
        ? canonicalAmazonUrl(asin)
        : stripQueryParams(productUrl);
      const tag = ctx?.affiliateTag ?? affiliateTag;

      if (!tag) {
        return { url: base, storeId: PLUGIN_ID, isAffiliate: false };
      }

      const outbound = new URL(base);
      outbound.searchParams.set("tag", tag);
      return { url: outbound.toString(), storeId: PLUGIN_ID, isAffiliate: true };
    },
  };
}

export { amazonUrlHandlers, resolveAmazonUrl } from "./handlers/url-pipeline.js";
export { shareShortUrlHandler } from "./handlers/share-short-url.handler.js";
export { standardProductUrlHandler } from "./handlers/standard-product-url.handler.js";

const createPlugin: PluginFactory = (config) => createAmazonPlugin(config as AmazonPluginConfig);

export default createPlugin;
