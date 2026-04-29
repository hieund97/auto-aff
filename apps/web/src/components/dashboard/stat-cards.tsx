"use client";

import { useEffect, useState } from "react";
import {
  MousePointer,
  ShoppingCart,
  DollarSign,
  Link as LinkIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiClient } from "@/lib/api";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/i18n-provider";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface OverviewData {
  totalClicks: number;
  conversions: number;
  revenue: number;
  activeLinks: number;
  clicksChange?: number;
  conversionsChange?: number;
  revenueChange?: number;
  activeLinksChange?: number;
}

interface StatCardDef {
  title: string;
  key: keyof OverviewData;
  changeKey: keyof OverviewData;
  icon: typeof MousePointer;
  format: (v: number) => string;
  iconColor: string;
  iconBg: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function StatCards() {
  const { t } = useTranslation();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const cards: StatCardDef[] = [
    {
      title: t("dashboard.stats.totalClicks"),
      key: "totalClicks",
      changeKey: "clicksChange",
      icon: MousePointer,
      format: formatNumber,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      title: t("dashboard.stats.conversions"),
      key: "conversions",
      changeKey: "conversionsChange",
      icon: ShoppingCart,
      format: formatNumber,
      iconColor: "text-green-600",
      iconBg: "bg-green-50",
    },
    {
      title: t("dashboard.stats.revenue"),
      key: "revenue",
      changeKey: "revenueChange",
      icon: DollarSign,
      format: formatCurrency,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      title: t("dashboard.stats.activeLinks"),
      key: "activeLinks",
      changeKey: "activeLinksChange",
      icon: LinkIcon,
      format: formatNumber,
      iconColor: "text-purple-600",
      iconBg: "bg-purple-50",
    },
  ];

  useEffect(() => {
    apiClient
      .get<OverviewData>("/api/analytics/overview")
      .then(setData)
      .catch(() => {
        // Silently fail — show zeros
        setData({
          totalClicks: 0,
          conversions: 0,
          revenue: 0,
          activeLinks: 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-10 rounded-lg" />
            </div>
            <Skeleton className="mt-3 h-8 w-24" />
            <Skeleton className="mt-2 h-3 w-16" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = (data?.[card.key] as number) ?? 0;
        const change = (data?.[card.changeKey] as number | undefined) ?? undefined;

        return (
          <Card key={card.key} className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-muted">{card.title}</p>
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg",
                  card.iconBg,
                )}
              >
                <Icon className={cn("h-5 w-5", card.iconColor)} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-text">
              {card.format(value)}
            </p>
            {change !== undefined && (
              <p
                className={cn(
                  "mt-1 text-xs font-medium",
                  change >= 0 ? "text-green-600" : "text-red-500",
                )}
              >
                {change >= 0 ? "+" : ""}
                {change}% {t("dashboard.stats.vsLastMonth")}
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
