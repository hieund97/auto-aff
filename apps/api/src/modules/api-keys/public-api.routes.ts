import type { FastifyInstance } from "fastify";
import { z } from "zod";
import * as linksService from "../links/links.service.js";

const convertSchema = z.object({
  url: z.string().url("Must be a valid URL"),
});

const bulkConvertSchema = z.object({
  urls: z
    .array(z.string().url("Each entry must be a valid URL"))
    .min(1, "At least one URL is required")
    .max(100, "Maximum 100 URLs allowed"),
});

export default async function publicApiRoutes(fastify: FastifyInstance) {
  // All public API routes use API key auth + rate limiting (not JWT)
  fastify.addHook("preHandler", fastify.rateLimit);

  // POST /api/v1/convert — convert a single link
  fastify.post("/api/v1/convert", async (request, reply) => {
    const { url } = convertSchema.parse(request.body);
    const apiKeyUser = (request as any).apiKeyUser as {
      userId: string;
    };

    const link = await linksService.createLink(
      fastify.prisma,
      fastify.redis,
      apiKeyUser.userId,
      url,
    );

    return reply.code(201).send({
      originalUrl: link.originalUrl,
      affiliateUrl: link.affiliateUrl,
      shortCode: link.shortCode,
      platform: link.platform,
    });
  });

  // POST /api/v1/convert/bulk — bulk convert links
  fastify.post("/api/v1/convert/bulk", async (request, reply) => {
    const { urls } = bulkConvertSchema.parse(request.body);
    const apiKeyUser = (request as any).apiKeyUser as {
      userId: string;
    };

    const results = await linksService.bulkCreate(
      fastify.prisma,
      fastify.redis,
      apiKeyUser.userId,
      urls,
    );

    return reply.code(200).send(results);
  });
}
