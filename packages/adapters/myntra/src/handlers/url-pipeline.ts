import type { ParsedProduct } from "@milacart/core";
import { ProductUrlHandlerRegistry } from "@milacart/core";
import { numericProductUrlHandler } from "./numeric-product-url.handler.js";
import { seoProductUrlHandler } from "./seo-product-url.handler.js";

/** SEO handler first — it produces better canonical URLs. */
export const myntraUrlHandlers = new ProductUrlHandlerRegistry([
  seoProductUrlHandler,
  numericProductUrlHandler,
]);

export interface MyntraUrlResolution {
  handlerId: string;
  inputUrl: string;
  parsed: ParsedProduct;
}

export function resolveMyntraUrl(inputUrl: string): MyntraUrlResolution {
  const handler = myntraUrlHandlers.detectParser(inputUrl);
  if (!handler) {
    throw new Error(`Invalid Myntra product URL: ${inputUrl}`);
  }

  const parsed = handler.tryParse(inputUrl);
  if (!parsed) {
    throw new Error(`Invalid Myntra product URL: ${inputUrl}`);
  }

  return {
    handlerId: handler.id,
    inputUrl,
    parsed,
  };
}
