"use client";

import { Shield, Activity, FileText, Headphones } from "lucide-react";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function Trust() {
  const { t } = useTranslation();
  const items = [
    { icon: Shield, title: t("landing.trust.security"), description: t("landing.trust.securityDesc") },
    { icon: Activity, title: t("landing.trust.uptime"), description: t("landing.trust.uptimeDesc") },
    { icon: FileText, title: t("landing.trust.docs"), description: t("landing.trust.docsDesc") },
    { icon: Headphones, title: t("landing.trust.support"), description: t("landing.trust.supportDesc") },
  ];
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50"><Icon className="h-6 w-6 text-blue-600" /></div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
