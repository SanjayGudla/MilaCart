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
import { MYNTRA_DOMAINS, PLUGIN_ID } from "./constants.js";
import { enrichMyntraProduct } from "./enricher/enrichment-pipeline.js";
import { myntraUrlHandlers, resolveMyntraUrl } from "./handlers/url-pipeline.js";
import { seoProductUrlHandler } from "./handlers/seo-product-url.handler.js";

export interface MyntraPluginConfig extends PluginConfig {
  affiliateId?: string;
}

export function createMyntraPlugin(config: MyntraPluginConfig = {}): StoreAdapterPlugin {
  const affiliateId = typeof config.affiliateId === "string" ? config.affiliateId : undefined;

  return {
    meta: {
      id: PLUGIN_ID,
      name: "Myntra",
      version: "0.1.0",
      domains: MYNTRA_DOMAINS,
    },

    canHandle(url: string): boolean {
      return (
        hostnameMatches(url, MYNTRA_DOMAINS) ||
        myntraUrlHandlers.detect(url) !== undefined
      );
    },

    parse(url: string) {
      return (
        seoProductUrlHandler.tryParse(url) ??
        myntraUrlHandlers.detectParser(url)?.tryParse(url) ??
        null
      );
    },

    async resolve(url: string, ctx?: ResolveContext): Promise<ResolvedProduct> {
      const { parsed } = resolveMyntraUrl(url);
      return enrichMyntraProduct(parsed, url, ctx);
    },

    buildOutboundUrl(productUrl: string, ctx?: AffiliateContext): OutboundLink {
      const parsed =
        seoProductUrlHandler.tryParse(productUrl) ??
        myntraUrlHandlers.detectParser(productUrl)?.tryParse(productUrl) ??
        null;
      const base = parsed?.canonicalUrl ?? stripQueryParams(productUrl);
      const affId = ctx?.affiliateTag ?? affiliateId;

      if (!affId) {
        return { url: base, storeId: PLUGIN_ID, isAffiliate: false };
      }

      const outbound = new URL(base);
      outbound.searchParams.set("utm_source", affId);
      return { url: outbound.toString(), storeId: PLUGIN_ID, isAffiliate: true };
    },
  };
}

export { myntraUrlHandlers, resolveMyntraUrl } from "./handlers/url-pipeline.js";
export { numericProductUrlHandler } from "./handlers/numeric-product-url.handler.js";
export { seoProductUrlHandler } from "./handlers/seo-product-url.handler.js";

const createPlugin: PluginFactory = (config) => createMyntraPlugin(config as MyntraPluginConfig);

export default createPlugin;
