import type { FastifyInstance } from "fastify";
import {
  createLinkSchema,
  bulkCreateSchema,
  listLinksSchema,
  updateLinkSchema,
} from "./links.schema.js";
import * as linksService from "./links.service.js";

export default async function linksRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook("preHandler", fastify.authenticate);

  // POST /api/links — create single link
  fastify.post("/api/links", async (request, reply) => {
    const { url } = createLinkSchema.parse(request.body);
    const link = await linksService.createLink(
      fastify.prisma,
      fastify.redis,
      request.user.id,
      url,
    );
    return reply.code(201).send(link);
  });

  // POST /api/links/bulk — bulk create
  fastify.post("/api/links/bulk", async (request, reply) => {
    const { urls } = bulkCreateSchema.parse(request.body);
    const results = await linksService.bulkCreate(
      fastify.prisma,
      fastify.redis,
      request.user.id,
      urls,
    );
    return reply.code(200).send(results);
  });

  // GET /api/links — list user's links
  fastify.get("/api/links", async (request, reply) => {
    const filters = listLinksSchema.parse(request.query);
    const result = await linksService.getLinks(
      fastify.prisma,
      request.user.id,
      filters,
    );
    return reply.code(200).send(result);
  });

  // PATCH /api/links/:id — update tags, isActive
  fastify.patch<{ Params: { id: string } }>(
    "/api/links/:id",
    async (request, reply) => {
      const data = updateLinkSchema.parse(request.body);
      const link = await linksService.updateLink(
        fastify.prisma,
        request.params.id,
        request.user.id,
        data,
      );
      return reply.code(200).send(link);
    },
  );

  // DELETE /api/links/:id — soft delete
  fastify.delete<{ Params: { id: string } }>(
    "/api/links/:id",
    async (request, reply) => {
      const link = await linksService.deleteLink(
        fastify.prisma,
        request.params.id,
        request.user.id,
      );
      return reply.code(200).send(link);
    },
  );
}
