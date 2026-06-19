import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  addItemToCart,
  createCart,
  deleteCart,
  deleteCartItem,
  getCartById,
  getCartByShareSlug,
  getCartItemById,
  listCarts,
  refreshCartItem,
} from "../services/carts.js";
import { resolveProductUrl } from "../services/resolver.js";

const createCartSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(300).optional(),
  ownerId: z.string().optional(),
});

const addItemSchema = z.object({
  productUrl: z.string().url(),
  quantity: z.number().int().min(1).max(99).optional(),
  notes: z.string().max(500).optional(),
});

export async function cartRoutes(app: FastifyInstance) {
  app.get("/api/carts", async (request) => {
    const query = z
      .object({ ownerId: z.string().optional() })
      .parse(request.query);
    const carts = await listCarts(query.ownerId);
    return { carts };
  });

  app.post("/api/carts", async (request, reply) => {
    const body = createCartSchema.parse(request.body);
    const cart = await createCart(body);
    return reply.code(201).send({ cart });
  });

  app.get("/api/carts/:id", async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const cart = await getCartById(id);
    if (!cart) return reply.code(404).send({ error: "Cart not found" });
    return { cart };
  });

  app.delete("/api/carts/:id", async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const deleted = await deleteCart(id);
    if (!deleted) return reply.code(404).send({ error: "Cart not found" });
    return { success: true };
  });

  app.get("/api/share/:slug", async (request, reply) => {
    const { slug } = z.object({ slug: z.string() }).parse(request.params);
    const cart = await getCartByShareSlug(slug);
    if (!cart) return reply.code(404).send({ error: "Shared cart not found" });
    return { cart };
  });

  app.post("/api/carts/:id/items", async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const body = addItemSchema.parse(request.body);

    const cart = await getCartById(id);
    if (!cart) return reply.code(404).send({ error: "Cart not found" });

    const resolved = await resolveProductUrl(app.pluginRegistry, body.productUrl);

    const item = await addItemToCart(id, {
      storeId: resolved.storeId,
      productUrl: body.productUrl,
      canonicalUrl: resolved.canonicalUrl,
      externalProductId: resolved.externalProductId,
      title: resolved.title,
      imageUrl: resolved.imageUrl,
      priceAmount: resolved.priceAmount,
      priceCurrency: resolved.priceCurrency,
      quantity: body.quantity ?? 1,
      notes: body.notes,
    });

    return reply.code(201).send({ item });
  });

  app.post("/api/carts/:cartId/items/:itemId/refresh", async (request, reply) => {
    const { cartId, itemId } = z
      .object({ cartId: z.string(), itemId: z.string() })
      .parse(request.params);

    const existing = await getCartItemById(itemId);
    if (!existing || existing.cartId !== cartId) {
      return reply.code(404).send({ error: "Item not found" });
    }

    try {
      const resolved = await resolveProductUrl(
        app.pluginRegistry,
        existing.productUrl || existing.canonicalUrl,
      );

      const item = await refreshCartItem(cartId, itemId, {
        storeId: resolved.storeId,
        canonicalUrl: resolved.canonicalUrl,
        externalProductId: resolved.externalProductId,
        title: resolved.title,
        imageUrl: resolved.imageUrl,
        priceAmount: resolved.priceAmount,
        priceCurrency: resolved.priceCurrency,
      });

      if (!item) return reply.code(404).send({ error: "Item not found" });

      return { item };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Refresh failed";
      return reply.code(422).send({ error: message });
    }
  });

  app.delete("/api/carts/:cartId/items/:itemId", async (request, reply) => {
    const { cartId, itemId } = z
      .object({ cartId: z.string(), itemId: z.string() })
      .parse(request.params);

    const deleted = await deleteCartItem(cartId, itemId);
    if (!deleted) return reply.code(404).send({ error: "Item not found" });

    return { success: true };
  });
}
