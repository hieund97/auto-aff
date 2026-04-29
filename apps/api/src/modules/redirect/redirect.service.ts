import type { FastifyInstance, FastifyRequest } from "fastify";

const LINK_CACHE_TTL = 3600; // seconds

export async function handleRedirect(
  fastify: FastifyInstance,
  shortCode: string,
  request: FastifyRequest,
) {
  const { redis, prisma, clickQueue } = fastify;

  // 1. Try Redis cache first
  let affiliateUrl = await redis.get(`link:${shortCode}`);

  if (!affiliateUrl) {
    // 2. Cache miss — query DB
    const link = await prisma.link.findUnique({
      where: { shortCode },
    });

    if (!link) {
      const error = new Error("Link not found");
      (error as any).statusCode = 404;
      throw error;
    }

    if (!link.isActive) {
      const error = new Error("Link is no longer active");
      (error as any).statusCode = 410;
      throw error;
    }

    affiliateUrl = link.affiliateUrl;

    // 4. Cache in Redis
    await redis.set(`link:${shortCode}`, affiliateUrl, "EX", LINK_CACHE_TTL);
  }

  // Look up the link ID for logging (needed for the click record)
  const link = await prisma.link.findUnique({
    where: { shortCode },
    select: { id: true },
  });

  if (link) {
    // 5. Enqueue click logging job (async, non-blocking)
    await clickQueue.add("log-click", {
      linkId: link.id,
      ip: request.ip,
      userAgent: request.headers["user-agent"] ?? "",
      referer: request.headers.referer ?? request.headers.referrer ?? null,
      timestamp: new Date().toISOString(),
    });

    // 6. Increment click count in Redis and DB
    await redis.incr(`clicks:${shortCode}`);
    await prisma.link.update({
      where: { id: link.id },
      data: { clickCount: { increment: 1 } },
    });
  }

  // 7. Return affiliate URL for redirect
  return affiliateUrl;
}
