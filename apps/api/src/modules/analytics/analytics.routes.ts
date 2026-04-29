import type { FastifyInstance } from "fastify";
import * as analyticsService from "./analytics.service.js";

const VALID_RANGES = ["7d", "30d", "90d"] as const;
type Range = (typeof VALID_RANGES)[number];

export default async function analyticsRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook("preHandler", fastify.authenticate);

  // GET /api/analytics/overview — returns overview stats
  fastify.get("/api/analytics/overview", async (request, reply) => {
    const overview = await analyticsService.getOverview(
      fastify.prisma,
      request.user.id,
    );
    return reply.code(200).send(overview);
  });

  // GET /api/analytics/chart?range=30d — returns chart data
  fastify.get("/api/analytics/chart", async (request, reply) => {
    const { range = "30d" } = request.query as { range?: string };

    if (!VALID_RANGES.includes(range as Range)) {
      return reply.code(400).send({
        error: `Invalid range. Must be one of: ${VALID_RANGES.join(", ")}`,
      });
    }

    const data = await analyticsService.getChartData(
      fastify.prisma,
      request.user.id,
      range as Range,
    );
    return reply.code(200).send(data);
  });

  // GET /api/analytics/top-links?limit=10 — returns top links
  fastify.get("/api/analytics/top-links", async (request, reply) => {
    const { limit = "10" } = request.query as { limit?: string };
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

    const links = await analyticsService.getTopLinks(
      fastify.prisma,
      request.user.id,
      parsedLimit,
    );
    return reply.code(200).send(links);
  });

  // GET /api/analytics/geo — returns geo breakdown
  fastify.get("/api/analytics/geo", async (request, reply) => {
    const geo = await analyticsService.getGeoBreakdown(
      fastify.prisma,
      request.user.id,
    );
    return reply.code(200).send(geo);
  });
}
