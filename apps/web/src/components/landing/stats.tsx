"use client";

import { useTranslation } from "@/lib/i18n/i18n-provider";

export function Stats() {
  const { t } = useTranslation();
  const stats = [
    { value: "50K+", label: t("landing.stats.links") },
    { value: "2M+", label: t("landing.stats.clicks") },
    { value: "1,200+", label: t("landing.stats.publishers") },
    { value: "99.9%", label: t("landing.stats.uptime") },
  ];
  return (
    <section className="bg-surface px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1 border-border text-center md:border-l md:first:border-l-0">
              <span className="text-3xl font-bold text-text md:text-4xl">{stat.value}</span>
              <span className="text-sm text-text-muted">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
