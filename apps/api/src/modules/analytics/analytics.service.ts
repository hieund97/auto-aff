import type { PrismaClient } from "@prisma/client";

export async function getOverview(prisma: PrismaClient, userId: string) {
  const [clickAgg, conversions, revenueAgg, activeLinks] = await Promise.all([
    // totalClicks: SUM of click_count from user's links
    prisma.link.aggregate({
      where: { userId },
      _sum: { clickCount: true },
    }),

    // totalConversions: COUNT of commissions where status = 'approved' or 'paid'
    prisma.commission.count({
      where: {
        userId,
        status: { in: ["approved", "paid"] },
      },
    }),

    // totalRevenue: SUM of commission_amt where status = 'approved' or 'paid'
    prisma.commission.aggregate({
      where: {
        userId,
        status: { in: ["approved", "paid"] },
      },
      _sum: { commissionAmt: true },
    }),

    // activeLinks: COUNT of links where isActive = true
    prisma.link.count({
      where: { userId, isActive: true },
    }),
  ]);

  return {
    totalClicks: clickAgg._sum.clickCount ?? 0,
    totalConversions: conversions,
    totalRevenue: revenueAgg._sum.commissionAmt?.toNumber() ?? 0,
    activeLinks,
  };
}

export async function getChartData(
  prisma: PrismaClient,
  userId: string,
  range: "7d" | "30d" | "90d",
) {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  // Get the user's link IDs for filtering
  const userLinks = await prisma.link.findMany({
    where: { userId },
    select: { id: true },
  });
  const linkIds = userLinks.map((l) => l.id);

  if (linkIds.length === 0) {
    return [];
  }

  // Get daily clicks
  const clicks = await prisma.click.groupBy({
    by: ["createdAt"],
    where: {
      linkId: { in: linkIds },
      createdAt: { gte: startDate },
    },
    _count: { id: true },
  });

  // Get daily revenue from commissions
  const commissions = await prisma.commission.groupBy({
    by: ["orderDate"],
    where: {
      userId,
      status: { in: ["approved", "paid"] },
      orderDate: { gte: startDate },
    },
    _sum: { commissionAmt: true },
  });

  // Build a map of date -> { clicks, revenue }
  const dataMap = new Map<string, { clicks: number; revenue: number }>();

  // Initialize all dates in the range
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().split("T")[0];
    dataMap.set(key, { clicks: 0, revenue: 0 });
  }

  // Aggregate clicks by date
  for (const c of clicks) {
    const key = c.createdAt.toISOString().split("T")[0];
    const entry = dataMap.get(key);
    if (entry) {
      entry.clicks += c._count.id;
    }
  }

  // Aggregate revenue by date
  for (const c of commissions) {
    const key = c.orderDate.toISOString().split("T")[0];
    const entry = dataMap.get(key);
    if (entry) {
      entry.revenue += c._sum.commissionAmt?.toNumber() ?? 0;
    }
  }

  // Convert map to sorted array
  return Array.from(dataMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      clicks: data.clicks,
      revenue: data.revenue,
    }));
}

export async function getTopLinks(
  prisma: PrismaClient,
  userId: string,
  limit = 10,
) {
  return prisma.link.findMany({
    where: { userId },
    orderBy: { clickCount: "desc" },
    take: limit,
  });
}

export async function getGeoBreakdown(prisma: PrismaClient, userId: string) {
  const userLinks = await prisma.link.findMany({
    where: { userId },
    select: { id: true },
  });
  const linkIds = userLinks.map((l) => l.id);

  if (linkIds.length === 0) {
    return [];
  }

  const results = await prisma.click.groupBy({
    by: ["country"],
    where: {
      linkId: { in: linkIds },
      country: { not: null },
    },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
  });

  return results.map((r) => ({
    country: r.country,
    count: r._count.id,
  }));
}
