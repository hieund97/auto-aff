import type { FastifyInstance } from "fastify";
import { registerSchema, loginSchema, refreshSchema } from "./auth.schema.js";
import * as authService from "./auth.service.js";

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post("/api/auth/register", async (request, reply) => {
    const body = registerSchema.parse(request.body);
    const result = await authService.register(
      fastify,
      body.email,
      body.name,
      body.password,
    );
    return reply.code(201).send(result);
  });

  fastify.post("/api/auth/login", async (request, reply) => {
    const body = loginSchema.parse(request.body);
    const result = await authService.login(fastify, body.email, body.password);
    return reply.code(200).send(result);
  });

  fastify.post("/api/auth/refresh", async (request, reply) => {
    const body = refreshSchema.parse(request.body);
    const result = await authService.refresh(fastify, body.refreshToken);
    return reply.code(200).send(result);
  });

  fastify.get(
    "/api/auth/me",
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { id } = request.user;
      const user = await fastify.prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
          plan: true,
          role: true,
          avatarUrl: true,
          createdAt: true,
        },
      });

      if (!user) {
        return reply.code(401).send({ error: "User not found" });
      }

      return reply.code(200).send(user);
    },
  );
}
