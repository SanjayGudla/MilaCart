/**
 * Building blocks for store adapters that support multiple URL shapes
 * (e.g. Amazon full product URLs vs amzn.in share short links).
 */

import type { ParsedProduct } from "../types/product.js";

export interface ProductUrlHandler {
  /** Stable identifier, e.g. "amazon.standard" or "amazon.share-short" */
  readonly id: string;
  /** Human-readable purpose for logs and debugging */
  readonly description: string;
  canHandle(url: string): boolean;
}

export interface SyncProductUrlParser extends ProductUrlHandler {
  tryParse(url: string): ParsedProduct | null;
}

export interface AsyncProductUrlExpander extends ProductUrlHandler {
  expand(url: string): Promise<string>;
}

export type AnyProductUrlHandler = SyncProductUrlParser | AsyncProductUrlExpander;

export function isUrlParser(handler: AnyProductUrlHandler): handler is SyncProductUrlParser {
  return "tryParse" in handler;
}

export function isUrlExpander(handler: AnyProductUrlHandler): handler is AsyncProductUrlExpander {
  return "expand" in handler;
}

export class ProductUrlHandlerRegistry {
  constructor(private readonly handlers: readonly AnyProductUrlHandler[]) {}

  list(): readonly AnyProductUrlHandler[] {
    return this.handlers;
  }

  detect(url: string): AnyProductUrlHandler | undefined {
    return this.handlers.find((handler) => handler.canHandle(url));
  }

  detectParser(url: string): SyncProductUrlParser | undefined {
    const handler = this.detect(url);
    return handler && isUrlParser(handler) ? handler : undefined;
  }

  detectExpander(url: string): AsyncProductUrlExpander | undefined {
    const handler = this.detect(url);
    return handler && isUrlExpander(handler) ? handler : undefined;
  }
}

export interface ResolvedUrlPipelineResult {
  handlerId: string;
  inputUrl: string;
  workingUrl: string;
}

/**
 * Normalizes an input URL through expanders first, then falls back to the original.
 * Expanders are tried in registration order when multiple match.
 */
export async function normalizeProductUrl(
  registry: ProductUrlHandlerRegistry,
  inputUrl: string,
): Promise<ResolvedUrlPipelineResult> {
  const expander = registry.detectExpander(inputUrl);
  if (expander) {
    const workingUrl = await expander.expand(inputUrl);
    return { handlerId: expander.id, inputUrl, workingUrl };
  }

  const parser = registry.detectParser(inputUrl);
  if (parser) {
    return { handlerId: parser.id, inputUrl, workingUrl: inputUrl };
  }

  return { handlerId: "unknown", inputUrl, workingUrl: inputUrl };
}
