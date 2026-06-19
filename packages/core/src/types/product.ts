import type { StoreId } from "./cart.js";

export interface ParsedProduct {
  storeId: StoreId;
  canonicalUrl: string;
  externalProductId?: string;
}

export interface ResolvedProduct {
  storeId: StoreId;
  canonicalUrl: string;
  externalProductId?: string;
  title: string;
  imageUrl?: string;
  priceAmount?: number;
  priceCurrency?: string;
}

export interface ResolveContext {
  fetchHtml?: (url: string) => Promise<string>;
}

export interface AffiliateContext {
  affiliateTag?: string;
  trackingId?: string;
}

export interface OutboundLink {
  url: string;
  storeId: StoreId;
  isAffiliate: boolean;
}
