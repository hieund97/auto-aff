import type { FastifyInstance } from "fastify";
import { z } from "zod";
import * as apiKeysService from "./api-keys.service.js";

const createKeySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
});

export default async function apiKeysRoutes(fastify: FastifyInstance) {
  // All routes require JWT authentication
  fastify.addHook("preHandler", fastify.authenticate);

  // POST /api/api-keys — create a new API key
  fastify.post("/api/api-keys", async (request, reply) => {
    const { name } = createKeySchema.parse(request.body);
    const result = await apiKeysService.createApiKey(
      fastify.prisma,
      request.user.id,
      name,
    );
    return reply.code(201).send(result);
  });

  // GET /api/api-keys — list user's API keys (masked)
  fastify.get("/api/api-keys", async (request, reply) => {
    const keys = await apiKeysService.listApiKeys(
      fastify.prisma,
      request.user.id,
    );
    return reply.code(200).send(keys);
  });

  // DELETE /api/api-keys/:id — revoke an API key
  fastify.delete<{ Params: { id: string } }>(
    "/api/api-keys/:id",
    async (request, reply) => {
      await apiKeysService.revokeApiKey(
        fastify.prisma,
        request.params.id,
        request.user.id,
      );
      return reply.code(200).send({ success: true });
    },
  );
}
