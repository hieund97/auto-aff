"use client";

import { QuickConvert } from "@/components/dashboard/quick-convert";
import { StatCards } from "@/components/dashboard/stat-cards";
import { AnalyticsChart } from "@/components/dashboard/chart";
import { TopLinks } from "@/components/dashboard/top-links";

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Quick convert bar */}
      <section className="mb-6">
        <QuickConvert />
      </section>

      {/* Stat cards */}
      <section className="mb-6">
        <StatCards />
      </section>

      {/* Chart + Top Links — 2-column layout */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnalyticsChart />
        </div>
        <div className="lg:col-span-1">
          <TopLinks />
        </div>
      </section>
    </main>
  );
}
