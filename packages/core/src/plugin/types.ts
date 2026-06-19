import { z } from "zod";
import type {
  AffiliateContext,
  OutboundLink,
  ParsedProduct,
  ResolvedProduct,
  ResolveContext,
} from "../types/product.js";

export const PluginConfigSchema = z.record(z.string(), z.unknown()).default({});

export const PluginEntrySchema = z.object({
  enabled: z.boolean().default(true),
  /** npm package name for dynamic loading, e.g. "@milacart/adapter-amazon" */
  package: z.string().optional(),
  config: PluginConfigSchema.optional(),
});

export const AdaptersConfigSchema = z.object({
  plugins: z.record(z.string(), PluginEntrySchema),
});

export type PluginConfig = z.infer<typeof PluginConfigSchema>;
export type PluginEntry = z.infer<typeof PluginEntrySchema>;
export type AdaptersConfig = z.infer<typeof AdaptersConfigSchema>;

export interface PluginMeta {
  id: string;
  name: string;
  version: string;
  /** Hostnames this plugin can handle, e.g. ["amazon.in", "www.amazon.in"] */
  domains: readonly string[];
}

export interface StoreAdapterPlugin {
  readonly meta: PluginMeta;

  /** Returns true if this plugin can handle the given URL. */
  canHandle(url: string): boolean;

  /** Parse URL into normalized product identity without network calls. */
  parse(url: string): ParsedProduct | null;

  /** Enrich product metadata (may fetch page HTML via context). */
  resolve(
    url: string,
    ctx?: ResolveContext,
  ): Promise<ResolvedProduct>;

  /** Build outbound purchase URL, optionally with affiliate tracking. */
  buildOutboundUrl(
    productUrl: string,
    ctx?: AffiliateContext,
  ): OutboundLink;
}

export type PluginFactory = (
  config?: PluginConfig,
) => StoreAdapterPlugin | Promise<StoreAdapterPlugin>;

export interface RegisteredPlugin {
  plugin: StoreAdapterPlugin;
  entry: PluginEntry;
  enabled: boolean;
}
