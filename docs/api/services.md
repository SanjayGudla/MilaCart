# API Services

Business logic lives in `apps/api/src/services/` — routes are thin HTTP wrappers.

## resolver.ts

Creates the resolve context and delegates to the plugin registry.

### `createResolveContext()`

Returns a `ResolveContext` with a default `fetchHtml` implementation:

- Desktop Chrome User-Agent
- `Accept: text/html`
- 10 second timeout via `AbortSignal.timeout(10000)`

### `resolveProductUrl(registry, url)`

```typescript
async function resolveProductUrl(
  registry: PluginRegistry,
  url: string,
): Promise<ResolvedProduct>
```

Used by cart item creation and refresh.

## carts.ts

Cart and item CRUD.

### `generateShareSlug()`

Uses `nanoid` with custom 10-char lowercase alphanumeric alphabet.

### `addItemToCart(cartId, input)`

1. Resolves `productUrl` via plugin registry
2. Creates `CartItem` with enriched fields
3. Updates cart `updatedAt` in a transaction

### `refreshCartItem(cartId, itemId)`

1. Loads existing item
2. Re-resolves `productUrl`
3. Merges with existing data via `merge-resolved.ts`
4. Updates item + cart `updatedAt`

### `recordOutboundClick(itemId)`

Called by redirect route before 302. Creates `OutboundClick` record.

## merge-resolved

`apps/api/src/services/merge-resolved.ts` — smart merge on refresh.

### Problem

When a store blocks server-side fetches (Flipkart captcha, cloud IP blocks), refresh returns placeholder titles like `Flipkart product SHIHKJD6ARHEZGKQ`. Without merge logic, this would **overwrite** a previously good title.

### `isPlaceholderTitle(title)`

```typescript
/^(Amazon|Flipkart|Myntra) product /i.test(title)
```

### `pickTitle(resolved, existing?)`

| Condition | Result |
|-----------|--------|
| Resolved title is not placeholder | Use resolved |
| Resolved is placeholder, existing is good | Keep existing |
| Both placeholder or no existing | Use resolved |

### `pickOptional(resolved, existing)`

For `imageUrl`, `priceAmount`, etc.:

- Prefer resolved value if present
- Fall back to existing value
- Return `null` if neither

### Example

```
Before refresh: title = "Wooden Elephant Showpiece", image = ✓
After blocked fetch: title = "Flipkart product SHIHK...", image = null
After merge: title = "Wooden Elephant Showpiece", image = ✓ (preserved)
```

See [ADR-004](../decisions/004-best-effort-enrichment.md).
