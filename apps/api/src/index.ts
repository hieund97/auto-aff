import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "./config.js";
import prismaPlugin from "./plugins/prisma.js";
import redisPlugin from "./plugins/redis.js";
import authPlugin from "./plugins/auth.js";
import authRoutes from "./modules/auth/auth.routes.js";
import linksRoutes from "./modules/links/links.routes.js";

export async function buildApp() {
  const app = Fastify({ logger: config.NODE_ENV !== "test" });

  await app.register(cors, { origin: config.WEB_URL });
  await app.register(prismaPlugin);
  await app.register(redisPlugin);
  await app.register(authPlugin);

  await app.register(authRoutes);
  await app.register(linksRoutes);

  app.get("/health", async () => ({ status: "ok" }));

  return app;
}

// Start server when run directly
const app = await buildApp();
await app.listen({ port: config.PORT, host: "0.0.0.0" });
