import type { FastifyInstance } from "fastify";
import { z } from "zod";
import * as commissionsService from "./commissions.service.js";

const listQuerySchema = z.object({
  status: z.enum(["pending", "approved", "paid", "rejected"]).optional(),
  platform: z.enum(["shopee", "tiktok", "lazada"]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export default async function commissionsRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook("preHandler", fastify.authenticate);

  // GET /api/commissions — list with filters
  fastify.get("/api/commissions", async (request, reply) => {
    const filters = listQuerySchema.parse(request.query);
    const result = await commissionsService.getCommissions(
      fastify.prisma,
      request.user.id,
      filters,
    );
    return reply.code(200).send(result);
  });

  // GET /api/commissions/summary — aggregated summary
  fastify.get("/api/commissions/summary", async (request, reply) => {
    const summary = await commissionsService.getCommissionSummary(
      fastify.prisma,
      request.user.id,
    );
    return reply.code(200).send(summary);
  });
}
