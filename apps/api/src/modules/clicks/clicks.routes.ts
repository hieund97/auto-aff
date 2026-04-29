import type { FastifyInstance } from "fastify";
import * as clicksService from "./clicks.service.js";

export default async function clicksRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook("preHandler", fastify.authenticate);

  // GET /api/clicks/:linkId — returns paginated clicks for a link
  fastify.get<{ Params: { linkId: string } }>(
    "/api/clicks/:linkId",
    async (request, reply) => {
      const { linkId } = request.params;
      const { page = "1", limit = "20" } = request.query as {
        page?: string;
        limit?: string;
      };

      const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
      const parsedLimit = Math.min(
        Math.max(parseInt(limit, 10) || 20, 1),
        100,
      );

      const result = await clicksService.getClicksByLink(
        fastify.prisma,
        linkId,
        request.user.id,
        parsedPage,
        parsedLimit,
      );
      return reply.code(200).send(result);
    },
  );
}
