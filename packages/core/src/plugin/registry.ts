import type {
  AdaptersConfig,
  PluginEntry,
  RegisteredPlugin,
  StoreAdapterPlugin,
} from "./types.js";
import type { ResolvedProduct, ResolveContext } from "../types/product.js";

export class PluginRegistry {
  private readonly plugins = new Map<string, RegisteredPlugin>();

  register(plugin: StoreAdapterPlugin, entry: PluginEntry = { enabled: true }): void {
    if (this.plugins.has(plugin.meta.id)) {
      throw new Error(`Plugin "${plugin.meta.id}" is already registered`);
    }

    this.plugins.set(plugin.meta.id, {
      plugin,
      entry,
      enabled: entry.enabled,
    });
  }

  unregister(id: string): boolean {
    return this.plugins.delete(id);
  }

  enable(id: string): void {
    const registered = this.getRegistered(id);
    if (!registered) {
      throw new Error(`Plugin "${id}" is not registered`);
    }
    registered.enabled = true;
    registered.entry.enabled = true;
  }

  disable(id: string): void {
    const registered = this.getRegistered(id);
    if (!registered) {
      throw new Error(`Plugin "${id}" is not registered`);
    }
    registered.enabled = false;
    registered.entry.enabled = false;
  }

  isEnabled(id: string): boolean {
    return this.getRegistered(id)?.enabled ?? false;
  }

  get(id: string): StoreAdapterPlugin | undefined {
    const registered = this.getRegistered(id);
    return registered?.enabled ? registered.plugin : undefined;
  }

  getRegistered(id: string): RegisteredPlugin | undefined {
    return this.plugins.get(id);
  }

  list(): RegisteredPlugin[] {
    return [...this.plugins.values()];
  }

  listEnabled(): StoreAdapterPlugin[] {
    return this.list()
      .filter((r) => r.enabled)
      .map((r) => r.plugin);
  }

  detect(url: string): StoreAdapterPlugin | null {
    for (const plugin of this.listEnabled()) {
      if (plugin.canHandle(url)) {
        return plugin;
      }
    }
    return null;
  }

  async resolve(url: string, ctx?: ResolveContext): Promise<ResolvedProduct> {
    const plugin = this.detect(url);
    if (!plugin) {
      throw new PluginNotFoundError(url);
    }
    return plugin.resolve(url, ctx);
  }

  applyConfig(config: AdaptersConfig): void {
    for (const [id, entry] of Object.entries(config.plugins)) {
      const registered = this.plugins.get(id);
      if (registered) {
        registered.entry = { ...registered.entry, ...entry };
        registered.enabled = entry.enabled;
      }
    }
  }
}

export class PluginNotFoundError extends Error {
  readonly url: string;

  constructor(url: string) {
    super(`No enabled store adapter can handle URL: ${url}`);
    this.name = "PluginNotFoundError";
    this.url = url;
  }
}
