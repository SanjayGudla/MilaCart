# Adapters Config

**File:** `apps/api/adapters.config.json`

Plugin enable/disable and per-store configuration. Loaded at API startup by `apps/api/src/config.ts`.

## Schema

Validated by Zod (`AdaptersConfigSchema` in `@milacart/core`):

```typescript
{
  plugins: {
    [pluginId: string]: {
      enabled: boolean;       // default: true
      package?: string;       // npm package for dynamic import
      config?: Record<string, unknown>;
    }
  }
}
```

## Current configuration

```json
{
  "plugins": {
    "amazon": {
      "enabled": true,
      "package": "@milacart/adapter-amazon",
      "config": {
        "affiliateTag": ""
      }
    },
    "flipkart": {
      "enabled": true,
      "package": "@milacart/adapter-flipkart",
      "config": {
        "affiliateId": ""
      }
    },
    "myntra": {
      "enabled": true,
      "package": "@milacart/adapter-myntra",
      "config": {
        "affiliateId": ""
      }
    }
  }
}
```

## Per-store config keys

| Plugin | Config key | Affiliate URL param |
|--------|-----------|---------------------|
| `amazon` | `affiliateTag` | `?tag={value}` |
| `flipkart` | `affiliateId` | `?affid={value}` |
| `myntra` | `affiliateId` | `?utm_source={value}` |

Empty string = no affiliate tracking (direct product URLs).

## Disabling a store

```json
{
  "plugins": {
    "myntra": {
      "enabled": false,
      "package": "@milacart/adapter-myntra",
      "config": {}
    }
  }
}
```

Disabled plugins are skipped by `PluginRegistry.detect()`.

## Why file-based, not env vars?

| Reason | Detail |
|--------|--------|
| Version controlled | Affiliate config changes go through code review |
| Typed per adapter | Each adapter defines its own config interface |
| Simple deploy | No secret manager needed for affiliate tags |

!!! note "Not for secrets"
    Affiliate tags are semi-public (visible in redirect URLs). True secrets (DB passwords) belong in env vars.

## Factory registration

Even with `package` field set, static factories must be registered in `apps/api/src/plugins/setup.ts` today:

```typescript
loader.registerFactory("amazon", createAmazonPlugin);
```

Future: dynamic `import(package)` without code changes for third-party adapters.

## Changing config

1. Edit `adapters.config.json`
2. Restart API (`pnpm dev` auto-restarts with tsx watch)
3. Production: redeploy API service

No database migration needed for config changes.
