import type { ParsedProduct } from "@milacart/core";
import {
  normalizeProductUrl,
  ProductUrlHandlerRegistry,
} from "@milacart/core";
import { shareShortUrlHandler } from "./share-short-url.handler.js";
import { standardProductUrlHandler } from "./standard-product-url.handler.js";

/** Order matters: expanders before parsers when detecting by specificity. */
export const amazonUrlHandlers = new ProductUrlHandlerRegistry([
  shareShortUrlHandler,
  standardProductUrlHandler,
]);

export interface AmazonUrlResolution {
  handlerId: string;
  inputUrl: string;
  workingUrl: string;
  parsed: ParsedProduct;
}

/**
 * Expressive pipeline:
 * 1. Detect URL shape (share-short vs standard)
 * 2. Normalize to a working Amazon product URL
 * 3. Parse ASIN via the standard handler
 */
export async function resolveAmazonUrl(inputUrl: string): Promise<AmazonUrlResolution> {
  const normalized = await normalizeProductUrl(amazonUrlHandlers, inputUrl);
  const parsed = standardProductUrlHandler.tryParse(normalized.workingUrl);

  if (!parsed) {
    throw new Error(`Invalid Amazon product URL: ${inputUrl}`);
  }

  return {
    handlerId: normalized.handlerId,
    inputUrl: normalized.inputUrl,
    workingUrl: normalized.workingUrl,
    parsed,
  };
}
