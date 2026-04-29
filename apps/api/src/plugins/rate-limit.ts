import crypto from "node:crypto";
import fp from "fastify-plugin";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { validateApiKey } from "../modules/api-keys/api-keys.service.js";

const PLAN_LIMITS: Record<string, number> = {
  free: 0,
  pro: 1000,
  business: 10000,
};

function getDateKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export default fp(async (fastify: FastifyInstance) => {
  fastify.decorate(
    "rateLimit",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const apiKeyHeader = request.headers["x-api-key"];
      if (!apiKeyHeader || typeof apiKeyHeader !== "string") {
        return reply.code(401).send({ error: "Missing X-API-Key header" });
      }

      // Hash the plaintext key to look it up
      const keyHash = crypto
        .createHash("sha256")
        .update(apiKeyHeader)
        .digest("hex");

      const keyData = await validateApiKey(
        fastify.prisma,
        fastify.redis,
        keyHash,
      );

      if (!keyData) {
        return reply.code(401).send({ error: "Invalid or revoked API key" });
      }

      const plan = keyData.plan as string;
      const limit = PLAN_LIMITS[plan] ?? 0;

      if (limit === 0) {
        return reply
          .code(403)
          .send({ error: "API access is not available on the free plan" });
      }

      // Redis-backed daily counter
      const dateKey = getDateKey();
      const redisKey = `ratelimit:${keyHash}:${dateKey}`;

      const current = await fastify.redis.incr(redisKey);

      // Set TTL on first increment so the key auto-expires
      if (current === 1) {
        await fastify.redis.expire(redisKey, 86400);
      }

      const remaining = Math.max(0, limit - current);

      // Calculate reset timestamp (midnight UTC of next day)
      const now = new Date();
      const tomorrow = new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate() + 1,
        ),
      );
      const resetTimestamp = Math.floor(tomorrow.getTime() / 1000);

      reply.header("X-RateLimit-Limit", limit);
      reply.header("X-RateLimit-Remaining", remaining);
      reply.header("X-RateLimit-Reset", resetTimestamp);

      if (current > limit) {
        return reply.code(429).send({
          error: "Rate limit exceeded",
          limit,
          remaining: 0,
          resetAt: tomorrow.toISOString(),
        });
      }

      // Attach the authenticated user info to the request for downstream handlers
      (request as any).apiKeyUser = keyData;
    },
  );
});

declare module "fastify" {
  interface FastifyInstance {
    rateLimit: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>;
  }
}
