"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    monthlyPrice: "0d",
    annualPrice: "0d",
    description: "Bat dau mien phi, khong gioi han thoi gian.",
    features: [
      { text: "100 links/thang", included: true },
      { text: "Click tracking co ban", included: true },
      { text: "1 nen tang", included: true },
      { text: "API access", included: false },
      { text: "Custom domain", included: false },
      { text: "Priority support", included: false },
    ],
    cta: "Bat dau mien phi",
    highlighted: false,
  },
  {
    name: "Pro",
    monthlyPrice: "159,000d",
    annualPrice: "129,000d",
    description: "Cho publisher nghiem tuc muon tang thu nhap.",
    badge: "PHO BIEN NHAT",
    features: [
      { text: "5,000 links/thang", included: true },
      { text: "Analytics nang cao", included: true },
      { text: "3 nen tang", included: true },
      { text: "API access", included: true },
      { text: "Custom domain", included: true },
      { text: "Priority support", included: false },
    ],
    cta: "Bat dau dung thu",
    highlighted: true,
  },
  {
    name: "Business",
    monthlyPrice: "399,000d",
    annualPrice: "329,000d",
    description: "Cho team va doanh nghiep can scale.",
    features: [
      { text: "Khong gioi han links", included: true },
      { text: "Analytics nang cao", included: true },
      { text: "Tat ca nen tang", included: true },
      { text: "API access", included: true },
      { text: "Custom domain", included: true },
      { text: "Priority support", included: true },
    ],
    cta: "Lien he",
    highlighted: false,
  },
];

export function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="bg-white px-6 py-20">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Bang gia
          </p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            Chon goi phu hop voi ban
          </h2>
        </div>

        {/* Toggle */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <span
            className={cn(
              "text-sm font-medium",
              !annual ? "text-slate-900" : "text-slate-400",
            )}
          >
            Hang thang
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className={cn(
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
              annual ? "bg-blue-600" : "bg-slate-200",
            )}
            aria-label="Toggle annual pricing"
          >
            <span
              className={cn(
                "inline-block h-4 w-4 rounded-full bg-white transition-transform",
                annual ? "translate-x-6" : "translate-x-1",
              )}
            />
          </button>
          <span
            className={cn(
              "text-sm font-medium",
              annual ? "text-slate-900" : "text-slate-400",
            )}
          >
            Hang nam
            <span className="ml-1 text-xs text-green-600">(-20%)</span>
          </span>
        </div>

        {/* Cards */}
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "relative rounded-xl border p-8",
                plan.highlighted
                  ? "border-blue-600 bg-white shadow-lg ring-1 ring-blue-600"
                  : "border-slate-200 bg-white",
              )}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                  {plan.badge}
                </span>
              )}

              <h3 className="text-lg font-semibold text-slate-900">
                {plan.name}
              </h3>
              <p className="mt-1 text-sm text-slate-500">{plan.description}</p>

              <div className="mt-6">
                <span className="text-4xl font-bold text-slate-900">
                  {annual ? plan.annualPrice : plan.monthlyPrice}
                </span>
                <span className="text-sm text-slate-400">/thang</span>
              </div>

              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <li key={f.text} className="flex items-center gap-3">
                    {f.included ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <X className="h-4 w-4 text-slate-300" />
                    )}
                    <span
                      className={cn(
                        "text-sm",
                        f.included ? "text-slate-600" : "text-slate-400",
                      )}
                    >
                      {f.text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link href="/register" className="block">
                  <Button
                    variant={plan.highlighted ? "primary" : "outline"}
                    size="lg"
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
