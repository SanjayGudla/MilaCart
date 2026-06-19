# Registry and Loader

## PluginRegistry

`packages/core/src/plugin/registry.ts` — runtime container for loaded plugins.

### Key methods

| Method | Description |
|--------|-------------|
| `register(plugin, entry?)` | Add a plugin; optional config entry |
| `unregister(id)` | Remove by plugin ID |
| `enable(id)` / `disable(id)` | Toggle without removing |
| `get(id)` | Get `RegisteredPlugin` by ID |
| `list()` / `listEnabled()` | All / enabled only |
| `detect(url)` | First enabled plugin where `canHandle(url)` |
| `resolve(url, ctx?)` | Detect + call `resolve()`; throws `PluginNotFoundError` |
| `applyConfig(config)` | Merge runtime config |

### PluginNotFoundError

```typescript
class PluginNotFoundError extends Error {
  readonly url: string;
}
```

Thrown when no enabled plugin handles a URL.

## PluginLoader

`packages/core/src/plugin/loader.ts` — instantiates plugins from config.

### Loading flow

```mermaid
graph TD
  Config["AdaptersConfig JSON"] --> Zod["Zod parse"]
  Zod --> Loop["For each plugin entry"]
  Loop --> Factory["resolveFactory(id, package)"]
  Factory --> Static{"Static factory<br/>registered?"}
  Static -->|Yes| UseStatic["Use factories[id]"]
  Static -->|No| Dynamic{"package field set?"}
  Dynamic -->|Yes| Import["dynamic import(package)"]
  Dynamic -->|No| Error["Throw error"]
  UseStatic --> Instantiate["factory(entry.config)"]
  Import --> Instantiate
  Instantiate --> Register["registry.register()"]
```

### Static registration (current)

`apps/api/src/plugins/setup.ts` registers factories explicitly:

```typescript
loader.registerFactory("amazon", createAmazonPlugin);
loader.registerFactory("flipkart", createFlipkartPlugin);
loader.registerFactory("myntra", createMyntraPlugin);
```

### Dynamic import (future)

`adapters.config.json` includes a `package` field:

```json
{
  "amazon": {
    "enabled": true,
    "package": "@milacart/adapter-amazon",
    "config": { "affiliateTag": "" }
  }
}
```

`PluginLoader` can `import(packageName)` and use `default` or `createPlugin` export — but static registration is required today unless the package is in `node_modules`.

## Config validation

```typescript
const AdaptersConfigSchema = z.object({
  plugins: z.record(z.string(), PluginEntrySchema),
});

const PluginEntrySchema = z.object({
  enabled: z.boolean().default(true),
  package: z.string().optional(),
  config: PluginConfigSchema.optional(),
});
```

Invalid config fails at API startup — fail fast.

## Fastify integration

```typescript
// apps/api/src/index.ts
app.decorate("pluginRegistry", pluginRegistry);

// routes access via:
request.server.pluginRegistry.resolve(url, ctx);
```

## API endpoint

`GET /api/plugins` — lists registered plugins with enabled state and domains. Useful for debugging.
