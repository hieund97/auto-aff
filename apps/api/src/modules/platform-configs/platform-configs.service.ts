import type { PrismaClient, Platform } from "@prisma/client";
import { encrypt } from "./crypto.js";

/**
 * Mask a secret string: show only the last 4 characters.
 * Returns null if the input is null/undefined.
 */
function maskSecret(value: string | null): string | null {
  if (!value) return null;
  if (value.length <= 4) return "***";
  return `***${value.slice(-4)}`;
}

/**
 * Create a platform configuration for a user.
 * Encrypts API credentials before storing.
 * Enforces unique (userId, platform).
 */
export async function createConfig(
  prisma: PrismaClient,
  userId: string,
  platform: Platform,
  affiliateId: string,
  apiKey?: string,
  apiSecret?: string,
) {
  const existing = await prisma.platformConfig.findUnique({
    where: { userId_platform: { userId, platform } },
  });

  if (existing) {
    const error = new Error(
      `Platform config for ${platform} already exists. Delete it first to reconfigure.`,
    );
    (error as any).statusCode = 409;
    throw error;
  }

  const apiKeyEnc = apiKey ? encrypt(apiKey) : null;
  const apiSecretEnc = apiSecret ? encrypt(apiSecret) : null;

  const configRecord = await prisma.platformConfig.create({
    data: {
      userId,
      platform,
      affiliateId,
      apiKeyEnc,
      apiSecretEnc,
    },
  });

  return {
    id: configRecord.id,
    platform: configRecord.platform,
    affiliateId: configRecord.affiliateId,
    apiKeyEnc: maskSecret(apiKey ?? null),
    apiSecretEnc: maskSecret(apiSecret ?? null),
    isVerified: configRecord.isVerified,
    createdAt: configRecord.createdAt,
  };
}

/**
 * List all platform configs for a user.
 * NEVER returns decrypted secrets — only masked values.
 */
export async function getConfigs(prisma: PrismaClient, userId: string) {
  const configs = await prisma.platformConfig.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return configs.map((c) => ({
    id: c.id,
    platform: c.platform,
    affiliateId: c.affiliateId,
    apiKeyEnc: c.apiKeyEnc ? maskSecret(c.apiKeyEnc) : null,
    apiSecretEnc: c.apiSecretEnc ? maskSecret(c.apiSecretEnc) : null,
    isVerified: c.isVerified,
    createdAt: c.createdAt,
  }));
}

/**
 * Delete a platform config with ownership check.
 */
export async function deleteConfig(
  prisma: PrismaClient,
  configId: string,
  userId: string,
) {
  const existing = await prisma.platformConfig.findFirst({
    where: { id: configId, userId },
  });

  if (!existing) {
    const error = new Error("Platform config not found");
    (error as any).statusCode = 404;
    throw error;
  }

  await prisma.platformConfig.delete({
    where: { id: configId },
  });

  return { success: true };
}
