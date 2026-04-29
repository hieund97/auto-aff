import type { FastifyInstance } from "fastify";
import { z } from "zod";
import * as platformConfigsService from "./platform-configs.service.js";

const createConfigSchema = z.object({
  platform: z.enum(["shopee", "tiktok", "lazada"]),
  affiliateId: z.string().min(1),
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
});

export default async function platformConfigsRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook("preHandler", fastify.authenticate);

  // POST /api/platform-configs — create a platform config
  fastify.post("/api/platform-configs", async (request, reply) => {
    const body = createConfigSchema.parse(request.body);
    const result = await platformConfigsService.createConfig(
      fastify.prisma,
      request.user.id,
      body.platform,
      body.affiliateId,
      body.apiKey,
      body.apiSecret,
    );
    return reply.code(201).send(result);
  });

  // GET /api/platform-configs — list configs (masked secrets)
  fastify.get("/api/platform-configs", async (request, reply) => {
    const configs = await platformConfigsService.getConfigs(
      fastify.prisma,
      request.user.id,
    );
    return reply.code(200).send(configs);
  });

  // DELETE /api/platform-configs/:id — delete a config
  fastify.delete<{ Params: { id: string } }>(
    "/api/platform-configs/:id",
    async (request, reply) => {
      const result = await platformConfigsService.deleteConfig(
        fastify.prisma,
        request.params.id,
        request.user.id,
      );
      return reply.code(200).send(result);
    },
  );
}
