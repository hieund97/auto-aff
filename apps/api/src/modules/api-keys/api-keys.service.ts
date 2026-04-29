import crypto from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import type Redis from "ioredis";

function hashApiKey(plaintext: string): string {
  return crypto.createHash("sha256").update(plaintext).digest("hex");
}

export async function createApiKey(
  prisma: PrismaClient,
  userId: string,
  name: string,
) {
  const plaintext = crypto.randomBytes(32).toString("hex");
  const keyHash = hashApiKey(plaintext);

  const apiKey = await prisma.apiKey.create({
    data: {
      userId,
      keyHash,
      name,
    },
  });

  // Return the plaintext key only once — it is never stored
  return {
    id: apiKey.id,
    name: apiKey.name,
    key: plaintext,
    createdAt: apiKey.createdAt,
  };
}

export async function listApiKeys(prisma: PrismaClient, userId: string) {
  const keys = await prisma.apiKey.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return keys.map((k) => ({
    id: k.id,
    name: k.name,
    keyPreview: k.keyHash.slice(0, 8) + "...",
    lastUsedAt: k.lastUsedAt,
    requestsToday: k.requestsToday,
    isActive: k.isActive,
    createdAt: k.createdAt,
  }));
}

export async function revokeApiKey(
  prisma: PrismaClient,
  keyId: string,
  userId: string,
) {
  const existing = await prisma.apiKey.findFirst({
    where: { id: keyId, userId },
  });

  if (!existing) {
    const error = new Error("API key not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const updated = await prisma.apiKey.update({
    where: { id: keyId },
    data: { isActive: false },
  });

  return updated;
}

export async function validateApiKey(
  prisma: PrismaClient,
  redis: Redis,
  keyHash: string,
) {
  // Try Redis cache first
  const cached = await redis.get(`apikey:${keyHash}`);
  if (cached) {
    const parsed = JSON.parse(cached);
    if (!parsed.isActive) return null;
    return parsed;
  }

  const apiKey = await prisma.apiKey.findUnique({
    where: { keyHash },
    include: {
      user: {
        select: { id: true, email: true, plan: true, role: true },
      },
    },
  });

  if (!apiKey || !apiKey.isActive) return null;

  // Update lastUsedAt
  await prisma.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date() },
  });

  const result = {
    keyId: apiKey.id,
    userId: apiKey.user.id,
    email: apiKey.user.email,
    plan: apiKey.user.plan,
    role: apiKey.user.role,
    isActive: apiKey.isActive,
  };

  // Cache for 5 minutes
  await redis.set(`apikey:${keyHash}`, JSON.stringify(result), "EX", 300);

  return result;
}
