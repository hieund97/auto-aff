"use client";

import { Star } from "lucide-react";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function Testimonials() {
  const { t } = useTranslation();
  const testimonials = [
    { quote: t("landing.testimonials.t1Text"), name: t("landing.testimonials.t1Name"), role: t("landing.testimonials.t1Role"), initials: "TH" },
    { quote: t("landing.testimonials.t2Text"), name: t("landing.testimonials.t2Name"), role: t("landing.testimonials.t2Role"), initials: "NL" },
    { quote: t("landing.testimonials.t3Text"), name: t("landing.testimonials.t3Name"), role: t("landing.testimonials.t3Role"), initials: "PD" },
  ];
  return (
    <section className="bg-[#fafafa] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">Publisher</h2>
        </div>
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {testimonials.map((t_item) => (
            <div key={t_item.name} className="rounded-xl border border-slate-200 bg-white p-8">
              <div className="flex gap-1">{Array.from({ length: 5 }).map((_, i) => (<Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />))}</div>
              <p className="mt-4 leading-relaxed text-slate-600">&ldquo;{t_item.quote}&rdquo;</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">{t_item.initials}</div>
                <div><p className="text-sm font-semibold text-slate-900">{t_item.name}</p><p className="text-xs text-slate-400">{t_item.role}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
