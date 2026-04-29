"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { apiClient } from "@/lib/api";
import { formatShortNumber } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface TopLink {
  id: string;
  name: string;
  shortCode: string;
  clicks: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function TopLinks() {
  const [links, setLinks] = useState<TopLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<TopLink[]>("/api/analytics/top-links?limit=5")
      .then(setLinks)
      .catch(() => setLinks([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Top Links
          </h3>
          <Link
            href="/links"
            className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            Xem tat ca
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="space-y-0 divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-6 py-3">
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-2/3" />
                  <SkeletonText className="w-1/2 h-3" />
                </div>
                <Skeleton className="h-5 w-12" />
              </div>
            ))}
          </div>
        ) : links.length === 0 ? (
          <div className="flex items-center justify-center px-6 py-8">
            <p className="text-sm text-slate-400">Chua co link nao</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {links.map((link) => (
              <div
                key={link.id}
                className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {link.name}
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    {`${API_URL}/r/${link.shortCode}`}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-slate-700">
                  {formatShortNumber(link.clicks)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
