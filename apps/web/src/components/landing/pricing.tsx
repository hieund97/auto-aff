"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function Pricing() {
  const [annual, setAnnual] = useState(false);
  const { t } = useTranslation();

  const plans = [
    {
      name: t("landing.pricing.free.name"), monthlyPrice: t("landing.pricing.free.price"), annualPrice: t("landing.pricing.free.price"),
      description: t("landing.pricing.free.desc"),
      features: [
        { text: t("landing.pricing.free.f1"), included: true }, { text: t("landing.pricing.free.f2"), included: true },
        { text: t("landing.pricing.free.f3"), included: true }, { text: t("landing.pricing.free.f4"), included: false },
        { text: t("landing.pricing.free.f5"), included: false }, { text: t("landing.pricing.free.f6"), included: false },
      ],
      cta: t("landing.pricing.free.cta"), highlighted: false,
    },
    {
      name: t("landing.pricing.pro.name"), monthlyPrice: t("landing.pricing.pro.price"), annualPrice: "129K",
      description: t("landing.pricing.pro.desc"), badge: t("landing.pricing.pro.badge"),
      features: [
        { text: t("landing.pricing.pro.f1"), included: true }, { text: t("landing.pricing.pro.f2"), included: true },
        { text: t("landing.pricing.pro.f3"), included: true }, { text: t("landing.pricing.pro.f4"), included: true },
        { text: t("landing.pricing.pro.f5"), included: true }, { text: t("landing.pricing.pro.f6"), included: false },
      ],
      cta: t("landing.pricing.pro.cta"), highlighted: true,
    },
    {
      name: t("landing.pricing.business.name"), monthlyPrice: t("landing.pricing.business.price"), annualPrice: "329K",
      description: t("landing.pricing.business.desc"),
      features: [
        { text: t("landing.pricing.business.f1"), included: true }, { text: t("landing.pricing.business.f2"), included: true },
        { text: t("landing.pricing.business.f3"), included: true }, { text: t("landing.pricing.business.f4"), included: true },
        { text: t("landing.pricing.business.f5"), included: true }, { text: t("landing.pricing.business.f6"), included: true },
      ],
      cta: t("landing.pricing.business.cta"), highlighted: false,
    },
  ];

  return (
    <section id="pricing" className="bg-white px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">{t("landing.pricing.label")}</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">{t("landing.pricing.title")}</h2>
        </div>
        <div className="mt-10 flex items-center justify-center gap-3">
          <span className={cn("text-sm font-medium", !annual ? "text-slate-900" : "text-slate-400")}>{t("landing.pricing.monthly")}</span>
          <button onClick={() => setAnnual(!annual)} className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition-colors", annual ? "bg-blue-600" : "bg-slate-200")} aria-label="Toggle annual pricing">
            <span className={cn("inline-block h-4 w-4 rounded-full bg-white transition-transform", annual ? "translate-x-6" : "translate-x-1")} />
          </button>
          <span className={cn("text-sm font-medium", annual ? "text-slate-900" : "text-slate-400")}>{t("landing.pricing.annual")}<span className="ml-1 text-xs text-green-600">(-20%)</span></span>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.name} className={cn("relative rounded-xl border p-8", plan.highlighted ? "border-blue-600 bg-white shadow-lg ring-1 ring-blue-600" : "border-slate-200 bg-white")}>
              {plan.badge && (<span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">{plan.badge}</span>)}
              <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
              <div className="mt-6"><span className="text-4xl font-bold text-slate-900">{annual ? plan.annualPrice : plan.monthlyPrice}</span><span className="text-sm text-slate-400">{t("landing.pricing.free.period")}</span></div>
              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (<li key={f.text} className="flex items-center gap-3">{f.included ? <Check className="h-4 w-4 text-green-600" /> : <X className="h-4 w-4 text-slate-300" />}<span className={cn("text-sm", f.included ? "text-slate-600" : "text-slate-400")}>{f.text}</span></li>))}
              </ul>
              <div className="mt-8"><Link href="/register" className="block"><Button variant={plan.highlighted ? "primary" : "outline"} size="lg" className="w-full">{plan.cta}</Button></Link></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
