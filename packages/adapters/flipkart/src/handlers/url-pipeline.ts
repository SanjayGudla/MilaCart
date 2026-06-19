import type { ParsedProduct } from "@milacart/core";
import { ProductUrlHandlerRegistry } from "@milacart/core";
import { queryPidUrlHandler } from "./query-pid-url.handler.js";
import { standardProductUrlHandler } from "./standard-product-url.handler.js";

/** Most specific handlers first. */
export const flipkartUrlHandlers = new ProductUrlHandlerRegistry([
  standardProductUrlHandler,
  queryPidUrlHandler,
]);

export interface FlipkartUrlResolution {
  handlerId: string;
  inputUrl: string;
  parsed: ParsedProduct;
}

export function resolveFlipkartUrl(inputUrl: string): FlipkartUrlResolution {
  const handler = flipkartUrlHandlers.detectParser(inputUrl);
  if (!handler) {
    throw new Error(`Invalid Flipkart product URL: ${inputUrl}`);
  }

  const parsed = handler.tryParse(inputUrl);
  if (!parsed) {
    throw new Error(`Invalid Flipkart product URL: ${inputUrl}`);
  }

  return {
    handlerId: handler.id,
    inputUrl,
    parsed,
  };
}
