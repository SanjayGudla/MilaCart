import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { resolveProductUrl } from "../services/resolver.js";

const resolveSchema = z.object({
  url: z.string().url(),
});

export async function resolveRoutes(app: FastifyInstance) {
  app.post("/api/resolve", async (request, reply) => {
    const body = resolveSchema.parse(request.body);

    try {
      const product = await resolveProductUrl(app.pluginRegistry, body.url);
      const plugin = app.pluginRegistry.detect(body.url);
      return {
        product,
        plugin: plugin
          ? { id: plugin.meta.id, name: plugin.meta.name }
          : null,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Resolve failed";
      return reply.code(422).send({ error: message });
    }
  });

  app.get("/api/plugins", async () => {
    return {
      plugins: app.pluginRegistry.list().map((entry) => ({
        id: entry.plugin.meta.id,
        name: entry.plugin.meta.name,
        version: entry.plugin.meta.version,
        domains: entry.plugin.meta.domains,
        enabled: entry.enabled,
      })),
    };
  });
}
