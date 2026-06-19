import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { getCartItemById, recordOutboundClick } from "../services/carts.js";

export async function redirectRoutes(app: FastifyInstance) {
  app.get("/r/:itemId", async (request, reply) => {
    const { itemId } = z.object({ itemId: z.string() }).parse(request.params);

    const item = await getCartItemById(itemId);
    if (!item) return reply.code(404).send({ error: "Item not found" });

    const plugin = app.pluginRegistry.get(item.storeId);
    if (!plugin) {
      return reply.redirect(item.canonicalUrl, 302);
    }

    const outbound = plugin.buildOutboundUrl(item.canonicalUrl);

    await recordOutboundClick({
      cartItemId: item.id,
      cartId: item.cartId,
      storeId: item.storeId,
      targetUrl: outbound.url,
    });

    return reply.redirect(outbound.url, 302);
  });
}
