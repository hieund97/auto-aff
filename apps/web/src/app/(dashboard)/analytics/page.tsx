"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  type TooltipProps,
} from "recharts";
import { Calendar, Globe, TrendingUp } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { apiClient } from "@/lib/api";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ChartDataPoint {
  date: string;
  clicks: number;
  revenue: number;
}

interface GeoEntry {
  country: string;
  clicks: number;
  percentage: number;
}

interface TopLinkEntry {
  rank: number;
  name: string;
  clicks: number;
  revenue: number;
}

type Range = "7d" | "30d" | "90d";

const ranges: { label: string; value: Range }[] = [
  { label: "7 ngay", value: "7d" },
  { label: "30 ngay", value: "30d" },
  { label: "90 ngay", value: "90d" },
];

/* ------------------------------------------------------------------ */
/*  Custom Tooltip                                                     */
/* ------------------------------------------------------------------ */

function ChartTooltip({
  active,
  payload,
  label,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-blue-600">
        {payload[0]?.value?.toLocaleString() ?? 0} clicks
      </p>
      {payload[1] && (
        <p className="text-sm font-semibold text-green-600">
          {formatCurrency(payload[1].value as number)}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>("30d");

  // Chart data
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(true);

  // Geo breakdown
  const [geoData, setGeoData] = useState<GeoEntry[]>([]);
  const [geoLoading, setGeoLoading] = useState(true);

  // Top links
  const [topLinks, setTopLinks] = useState<TopLinkEntry[]>([]);
  const [topLinksLoading, setTopLinksLoading] = useState(true);

  // Fetch chart data when range changes
  useEffect(() => {
    setChartLoading(true);
    apiClient
      .get<ChartDataPoint[]>(`/api/analytics/chart?range=${range}`)
      .then(setChartData)
      .catch(() => setChartData([]))
      .finally(() => setChartLoading(false));
  }, [range]);

  // Fetch geo data on mount
  useEffect(() => {
    setGeoLoading(true);
    apiClient
      .get<GeoEntry[]>("/api/analytics/geo")
      .then(setGeoData)
      .catch(() => setGeoData([]))
      .finally(() => setGeoLoading(false));
  }, []);

  // Fetch top links on mount
  useEffect(() => {
    setTopLinksLoading(true);
    apiClient
      .get<TopLinkEntry[]>("/api/analytics/top-links?limit=10")
      .then(setTopLinks)
      .catch(() => setTopLinks([]))
      .finally(() => setTopLinksLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Theo doi hieu suat clicks va doanh thu cua ban.
        </p>
      </div>

      {/* Main Chart */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Clicks & Revenue
              </h2>
            </div>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5">
              {ranges.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRange(r.value)}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                    range === r.value
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartLoading ? (
            <Skeleton className="h-[400px] w-full" />
          ) : chartData.length === 0 ? (
            <div className="flex h-[400px] flex-col items-center justify-center">
              <TrendingUp className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm text-slate-400">
                Chua co du lieu. Hay tao link va chia se!
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart
                data={chartData}
                margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="analyticsClicksGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="analyticsRevenueGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#analyticsClicksGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#16a34a"
                  strokeWidth={2}
                  fill="url(#analyticsRevenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Two-column layout: Geo Breakdown + Top Links */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Geo Breakdown */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Geo Breakdown
              </h2>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {geoLoading ? (
              <div className="space-y-0 divide-y divide-slate-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-6 py-3">
                    <Skeleton className="h-4 w-20" />
                    <div className="flex-1" />
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-10" />
                  </div>
                ))}
              </div>
            ) : geoData.length === 0 ? (
              <div className="flex items-center justify-center px-6 py-12">
                <p className="text-sm text-slate-400">
                  Chua co du lieu dia ly.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quoc gia</TableHead>
                    <TableHead className="text-right">Clicks</TableHead>
                    <TableHead className="text-right">%</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {geoData.map((entry) => (
                    <TableRow key={entry.country}>
                      <TableCell className="font-medium">
                        {entry.country}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(entry.clicks)}
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        {entry.percentage.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Right: Top Links */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Top Links
              </h2>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {topLinksLoading ? (
              <div className="space-y-0 divide-y divide-slate-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-6 py-3">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-2/3" />
                    </div>
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : topLinks.length === 0 ? (
              <div className="flex items-center justify-center px-6 py-12">
                <p className="text-sm text-slate-400">
                  Chua co link nao.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>San pham</TableHead>
                    <TableHead className="text-right">Clicks</TableHead>
                    <TableHead className="text-right">Doanh thu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topLinks.map((link, idx) => (
                    <TableRow key={link.name + idx}>
                      <TableCell>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {link.rank || idx + 1}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {link.name}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(link.clicks)}
                      </TableCell>
                      <TableCell className="text-right text-green-600 font-medium">
                        {formatCurrency(link.revenue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
