"use client";

import { useTranslation } from "@/lib/i18n/i18n-provider";

const logos = ["SHOPEE", "TIKTOK SHOP", "LAZADA", "ACCESSTRADE", "MASOFFER"];

export function Logos() {
  const { t } = useTranslation();
  return (
    <section className="bg-background px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <p className="text-sm font-medium text-text-faint">{t("landing.logos.title")}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {logos.map((name) => (<span key={name} className="text-lg font-bold tracking-wider text-text opacity-50">{name}</span>))}
        </div>
      </div>
    </section>
  );
}
