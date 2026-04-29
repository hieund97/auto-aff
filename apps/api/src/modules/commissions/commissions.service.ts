import type { PrismaClient, Prisma, CommissionStatus, Platform } from "@prisma/client";
import type { ShopeeConversion } from "../../lib/shopee-affiliate.js";

export interface CommissionFilters {
  status?: CommissionStatus;
  platform?: Platform;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

/**
 * Get paginated commissions for a user with optional filters.
 */
export async function getCommissions(
  prisma: PrismaClient,
  userId: string,
  filters: CommissionFilters,
) {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 20;
  const skip = (page - 1) * limit;

  const where: Prisma.CommissionWhereInput = { userId };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.platform) {
    where.platform = filters.platform;
  }

  if (filters.startDate || filters.endDate) {
    where.orderDate = {};
    if (filters.startDate) {
      where.orderDate.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      where.orderDate.lte = new Date(filters.endDate);
    }
  }

  const [commissions, total] = await Promise.all([
    prisma.commission.findMany({
      where,
      skip,
      take: limit,
      orderBy: { orderDate: "desc" },
    }),
    prisma.commission.count({ where }),
  ]);

  return {
    data: commissions,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get aggregated commission summary for a user.
 */
export async function getCommissionSummary(
  prisma: PrismaClient,
  userId: string,
) {
  const statuses = ["pending", "approved", "paid", "rejected"] as const;

  const results = await Promise.all(
    statuses.map((status) =>
      prisma.commission.aggregate({
        where: { userId, status },
        _sum: { commissionAmt: true },
      }),
    ),
  );

  return {
    totalPending: results[0]._sum.commissionAmt?.toNumber() ?? 0,
    totalApproved: results[1]._sum.commissionAmt?.toNumber() ?? 0,
    totalPaid: results[2]._sum.commissionAmt?.toNumber() ?? 0,
    totalRejected: results[3]._sum.commissionAmt?.toNumber() ?? 0,
  };
}

/**
 * Upsert commission records from Shopee API conversion data.
 * Deduplicates by orderId.
 */
export async function syncCommissions(
  prisma: PrismaClient,
  userId: string,
  conversions: ShopeeConversion[],
) {
  let synced = 0;

  for (const conversion of conversions) {
    // Look up the link by the subId (short code)
    const link = await prisma.link.findFirst({
      where: {
        shortCode: conversion.subId,
        userId,
      },
    });

    if (!link) {
      // Skip conversions we cannot match to a link
      continue;
    }

    await prisma.commission.upsert({
      where: { orderId: conversion.orderId },
      create: {
        userId,
        linkId: link.id,
        orderId: conversion.orderId,
        orderAmount: conversion.orderAmount,
        commissionRate: conversion.commissionRate,
        commissionAmt: conversion.commissionAmount,
        status: conversion.status,
        platform: "shopee",
        orderDate: conversion.orderDate,
        syncedAt: new Date(),
      },
      update: {
        orderAmount: conversion.orderAmount,
        commissionRate: conversion.commissionRate,
        commissionAmt: conversion.commissionAmount,
        status: conversion.status,
        syncedAt: new Date(),
      },
    });

    synced++;
  }

  return { synced, total: conversions.length };
}
