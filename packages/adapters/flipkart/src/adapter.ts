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
import { FLIPKART_DOMAINS, PLUGIN_ID } from "./constants.js";
import { enrichFlipkartProduct } from "./enricher/enrichment-pipeline.js";
import { flipkartUrlHandlers, resolveFlipkartUrl } from "./handlers/url-pipeline.js";
import { standardProductUrlHandler } from "./handlers/standard-product-url.handler.js";

export interface FlipkartPluginConfig extends PluginConfig {
  affiliateId?: string;
}

export function createFlipkartPlugin(config: FlipkartPluginConfig = {}): StoreAdapterPlugin {
  const affiliateId = typeof config.affiliateId === "string" ? config.affiliateId : undefined;

  return {
    meta: {
      id: PLUGIN_ID,
      name: "Flipkart",
      version: "0.1.0",
      domains: FLIPKART_DOMAINS,
    },

    canHandle(url: string): boolean {
      return (
        hostnameMatches(url, FLIPKART_DOMAINS) ||
        flipkartUrlHandlers.detect(url) !== undefined
      );
    },

    parse(url: string) {
      return (
        standardProductUrlHandler.tryParse(url) ??
        flipkartUrlHandlers.detectParser(url)?.tryParse(url) ??
        null
      );
    },

    async resolve(url: string, ctx?: ResolveContext): Promise<ResolvedProduct> {
      const { parsed } = resolveFlipkartUrl(url);
      return enrichFlipkartProduct(parsed, url, ctx);
    },

    buildOutboundUrl(productUrl: string, ctx?: AffiliateContext): OutboundLink {
      const parsed =
        standardProductUrlHandler.tryParse(productUrl) ??
        flipkartUrlHandlers.detectParser(productUrl)?.tryParse(productUrl) ??
        null;
      const base = parsed?.canonicalUrl ?? stripQueryParams(productUrl, ["pid"]);
      const affId = ctx?.affiliateTag ?? affiliateId;

      if (!affId) {
        return { url: base, storeId: PLUGIN_ID, isAffiliate: false };
      }

      const outbound = new URL(base);
      outbound.searchParams.set("affid", affId);
      return { url: outbound.toString(), storeId: PLUGIN_ID, isAffiliate: true };
    },
  };
}

export { flipkartUrlHandlers, resolveFlipkartUrl } from "./handlers/url-pipeline.js";
export { queryPidUrlHandler } from "./handlers/query-pid-url.handler.js";
export { standardProductUrlHandler } from "./handlers/standard-product-url.handler.js";

const createPlugin: PluginFactory = (config) => createFlipkartPlugin(config as FlipkartPluginConfig);

export default createPlugin;
