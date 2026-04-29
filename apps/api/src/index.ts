import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "./config.js";
import prismaPlugin from "./plugins/prisma.js";
import redisPlugin from "./plugins/redis.js";
import authPlugin from "./plugins/auth.js";
import bullPlugin from "./plugins/bull.js";
import authRoutes from "./modules/auth/auth.routes.js";
import linksRoutes from "./modules/links/links.routes.js";
import redirectRoutes from "./modules/redirect/redirect.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";
import clicksRoutes from "./modules/clicks/clicks.routes.js";
import platformConfigsRoutes from "./modules/platform-configs/platform-configs.routes.js";
import commissionsRoutes from "./modules/commissions/commissions.routes.js";
import apiKeysRoutes from "./modules/api-keys/api-keys.routes.js";
import publicApiRoutes from "./modules/api-keys/public-api.routes.js";
import subscriptionsRoutes from "./modules/subscriptions/subscriptions.routes.js";
import rateLimitPlugin from "./plugins/rate-limit.js";
import { startClickLoggerWorker } from "./workers/click-logger.worker.js";
import { startCommissionSyncWorker } from "./workers/commission-sync.worker.js";

export async function buildApp() {
  const app = Fastify({ logger: config.NODE_ENV !== "test" });

  await app.register(cors, {
    origin: config.NODE_ENV === "development" ? true : config.WEB_URL,
    credentials: true,
  });
  await app.register(prismaPlugin);
  await app.register(redisPlugin);
  await app.register(authPlugin);
  await app.register(rateLimitPlugin);
  await app.register(bullPlugin);

  await app.register(authRoutes);
  await app.register(linksRoutes);
  await app.register(redirectRoutes);
  await app.register(analyticsRoutes);
  await app.register(clicksRoutes);
  await app.register(platformConfigsRoutes);
  await app.register(commissionsRoutes);
  await app.register(apiKeysRoutes);
  await app.register(publicApiRoutes);
  await app.register(subscriptionsRoutes);

  app.get("/health", async () => ({ status: "ok" }));

  // Start the click-logger BullMQ worker
  const clickWorker = startClickLoggerWorker();
  app.addHook("onClose", async () => {
    await clickWorker.close();
  });

  // Start the commission-sync BullMQ worker (runs every 6 hours)
  const { worker: commissionWorker, queue: commissionQueue } =
    startCommissionSyncWorker();
  app.addHook("onClose", async () => {
    await commissionWorker.close();
    await commissionQueue.close();
  });

  return app;
}

// Start server when run directly
const app = await buildApp();
await app.listen({ port: config.PORT, host: "0.0.0.0" });
