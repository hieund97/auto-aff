"use client";

import { Link, Zap, DollarSign } from "lucide-react";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function HowItWorks() {
  const { t } = useTranslation();
  const steps = [
    { icon: Link, step: "01", title: t("landing.howItWorks.step1Title"), description: t("landing.howItWorks.step1Desc") },
    { icon: Zap, step: "02", title: t("landing.howItWorks.step2Title"), description: t("landing.howItWorks.step2Desc") },
    { icon: DollarSign, step: "03", title: t("landing.howItWorks.step3Title"), description: t("landing.howItWorks.step3Desc") },
  ];
  return (
    <section className="bg-background px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("landing.howItWorks.label")}</p>
          <h2 className="mt-3 text-3xl font-bold text-text md:text-4xl">{t("landing.howItWorks.title")}</h2>
          <p className="mt-4 text-lg text-text-muted">{t("landing.howItWorks.subtitle")}</p>
        </div>
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="group rounded-xl border border-border bg-surface p-8 transition-all hover:border-blue-200 hover:shadow-md">
                <div className="mb-4 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-primary transition-colors group-hover:bg-blue-600 group-hover:text-white"><Icon className="h-6 w-6" /></div>
                  <span className="text-sm font-bold text-text-faint">{item.step}</span>
                </div>
                <h3 className="text-lg font-semibold text-text">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
