import type { FastifyInstance } from "fastify";
import { handleRedirect } from "./redirect.service.js";

export default async function redirectRoutes(fastify: FastifyInstance) {
  fastify.get<{ Params: { code: string } }>(
    "/r/:code",
    async (request, reply) => {
      const { code } = request.params;
      const affiliateUrl = await handleRedirect(fastify, code, request);

      return reply
        .header("Location", affiliateUrl)
        .header("Cache-Control", "no-cache, no-store")
        .code(301)
        .send();
    },
  );
}
