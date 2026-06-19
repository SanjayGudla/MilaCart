import type { PluginRegistry, ResolveContext, ResolvedProduct } from "@milacart/core";

export function createResolveContext(): ResolveContext {
  return {
    async fetchHtml(url: string): Promise<string> {
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "en-IN,en;q=0.9",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status}`);
      }

      return response.text();
    },
  };
}

export async function resolveProductUrl(
  registry: PluginRegistry,
  url: string,
): Promise<ResolvedProduct> {
  const ctx = createResolveContext();
  return registry.resolve(url, ctx);
}
