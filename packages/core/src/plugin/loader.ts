import type { PluginFactory } from "./types.js";
import { AdaptersConfigSchema, type AdaptersConfig } from "./types.js";
import { PluginRegistry } from "./registry.js";

export interface PluginModule {
  default?: PluginFactory;
  createPlugin?: PluginFactory;
}

export interface PluginLoaderOptions {
  /** Statically known plugin factories keyed by plugin id */
  factories?: Record<string, PluginFactory>;
}

/**
 * Loads store adapter plugins from config.
 *
 * Static factories are used today; the `package` field in config is reserved
 * for future dynamic `import()` of third-party adapter packages.
 */
export class PluginLoader {
  private readonly factories: Record<string, PluginFactory>;

  constructor(options: PluginLoaderOptions = {}) {
    this.factories = options.factories ?? {};
  }

  registerFactory(id: string, factory: PluginFactory): void {
    this.factories[id] = factory;
  }

  async load(config: AdaptersConfig): Promise<PluginRegistry> {
    const parsed = AdaptersConfigSchema.parse(config);
    const registry = new PluginRegistry();

    for (const [id, entry] of Object.entries(parsed.plugins)) {
      const factory = await this.resolveFactory(id, entry.package);
      const plugin = await factory(entry.config);
      registry.register(plugin, entry);
    }

    return registry;
  }

  private async resolveFactory(
    id: string,
    packageName?: string,
  ): Promise<PluginFactory> {
    if (this.factories[id]) {
      return this.factories[id];
    }

    if (packageName) {
      const mod = (await import(packageName)) as PluginModule;
      const factory = mod.default ?? mod.createPlugin;
      if (!factory) {
        throw new Error(
          `Plugin package "${packageName}" must export default or createPlugin factory`,
        );
      }
      return factory;
    }

    throw new Error(
      `No factory registered for plugin "${id}". Register via PluginLoader.registerFactory() or set "package" in config.`,
    );
  }
}
