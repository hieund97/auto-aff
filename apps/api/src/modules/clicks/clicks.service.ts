import type { PrismaClient } from "@prisma/client";

export async function getClicksByLink(
  prisma: PrismaClient,
  linkId: string,
  userId: string,
  page = 1,
  limit = 20,
) {
  // Verify link ownership
  const link = await prisma.link.findFirst({
    where: { id: linkId, userId },
  });

  if (!link) {
    const error = new Error("Link not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const skip = (page - 1) * limit;

  const [clicks, total] = await Promise.all([
    prisma.click.findMany({
      where: { linkId },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.click.count({ where: { linkId } }),
  ]);

  return {
    data: clicks,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
