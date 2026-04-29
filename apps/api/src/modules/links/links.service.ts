import type { PrismaClient, Prisma } from "@prisma/client";
import type Redis from "ioredis";
import { isValidProductUrl, detectPlatform, generateAffiliateUrl } from "./link-parser.js";
import { generateShortCode } from "./short-code.js";
import type { ListLinksInput, UpdateLinkInput } from "./links.schema.js";

const LINK_CACHE_TTL = 3600; // seconds

export async function createLink(
  prisma: PrismaClient,
  redis: Redis,
  userId: string,
  url: string,
) {
  if (!isValidProductUrl(url)) {
    const error = new Error("Invalid or unsupported product URL");
    (error as any).statusCode = 400;
    throw error;
  }

  const platform = detectPlatform(url);
  if (!platform) {
    const error = new Error("Could not detect platform from URL");
    (error as any).statusCode = 400;
    throw error;
  }

  const platformConfig = await prisma.platformConfig.findUnique({
    where: { userId_platform: { userId, platform } },
  });

  if (!platformConfig) {
    const error = new Error("Platform not configured");
    (error as any).statusCode = 400;
    throw error;
  }

  const shortCode = await generateShortCode(prisma);
  const affiliateUrl = generateAffiliateUrl(
    url,
    platformConfig.affiliateId,
    shortCode,
  );

  const link = await prisma.link.create({
    data: {
      userId,
      originalUrl: url,
      affiliateUrl,
      shortCode,
      platform,
    },
  });

  await redis.set(`link:${shortCode}`, affiliateUrl, "EX", LINK_CACHE_TTL);

  return link;
}

export async function bulkCreate(
  prisma: PrismaClient,
  redis: Redis,
  userId: string,
  urls: string[],
) {
  const results = await Promise.allSettled(
    urls.map((url) => createLink(prisma, redis, userId, url)),
  );

  return results.map((result, index) => {
    if (result.status === "fulfilled") {
      return { url: urls[index], success: true, link: result.value };
    }
    return {
      url: urls[index],
      success: false,
      error: result.reason?.message ?? "Unknown error",
    };
  });
}

export async function getLinks(
  prisma: PrismaClient,
  userId: string,
  filters: ListLinksInput,
) {
  const { page, limit, platform, search } = filters;
  const skip = (page - 1) * limit;

  const where: Prisma.LinkWhereInput = { userId };

  if (platform) {
    where.platform = platform;
  }

  if (search) {
    where.OR = [
      { productName: { contains: search, mode: "insensitive" } },
      { originalUrl: { contains: search, mode: "insensitive" } },
    ];
  }

  const [links, total] = await Promise.all([
    prisma.link.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.link.count({ where }),
  ]);

  return {
    data: links,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function updateLink(
  prisma: PrismaClient,
  linkId: string,
  userId: string,
  data: UpdateLinkInput,
) {
  const link = await prisma.link.findFirst({
    where: { id: linkId, userId },
  });

  if (!link) {
    const error = new Error("Link not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const updated = await prisma.link.update({
    where: { id: linkId },
    data,
  });

  return updated;
}

export async function deleteLink(
  prisma: PrismaClient,
  linkId: string,
  userId: string,
) {
  const link = await prisma.link.findFirst({
    where: { id: linkId, userId },
  });

  if (!link) {
    const error = new Error("Link not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const updated = await prisma.link.update({
    where: { id: linkId },
    data: { isActive: false },
  });

  return updated;
}
