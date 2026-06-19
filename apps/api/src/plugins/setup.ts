import createAmazonPlugin from "@milacart/adapter-amazon";
import createFlipkartPlugin from "@milacart/adapter-flipkart";
import createMyntraPlugin from "@milacart/adapter-myntra";
import type { AdaptersConfig, PluginRegistry } from "@milacart/core";
import { PluginLoader } from "@milacart/core";

/**
 * Bootstraps the plugin registry from adapters.config.json.
 *
 * Built-in factories are registered here. Third-party adapters can be loaded
 * via the `package` field in config without modifying this file.
 */
export async function createPluginRegistry(
  adaptersConfig: AdaptersConfig,
): Promise<PluginRegistry> {
  const loader = new PluginLoader({
    factories: {
      amazon: createAmazonPlugin,
      flipkart: createFlipkartPlugin,
      myntra: createMyntraPlugin,
    },
  });

  return loader.load(adaptersConfig);
}
