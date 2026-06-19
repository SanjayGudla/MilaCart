import cors from "@fastify/cors";
import Fastify from "fastify";
import type { PluginRegistry } from "@milacart/core";
import { createCorsOriginHandler } from "./cors.js";
import { loadConfig } from "./config.js";
import { createPluginRegistry } from "./plugins/setup.js";
import { cartRoutes } from "./routes/carts.js";
import { redirectRoutes } from "./routes/redirect.js";
import { resolveRoutes } from "./routes/resolve.js";

declare module "fastify" {
  interface FastifyInstance {
    pluginRegistry: PluginRegistry;
  }
}

async function main() {
  const config = loadConfig();
  const pluginRegistry = await createPluginRegistry(config.adapters);

  const app = Fastify({ logger: true });
  app.decorate("pluginRegistry", pluginRegistry);

  await app.register(cors, {
    origin: createCorsOriginHandler(config.corsOrigins),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });

  app.get("/health", async () => ({
    status: "ok",
    plugins: pluginRegistry.listEnabled().map((p) => p.meta.id),
  }));

  await app.register(cartRoutes);
  await app.register(resolveRoutes);
  await app.register(redirectRoutes);

  await app.listen({ port: config.port, host: config.host });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
