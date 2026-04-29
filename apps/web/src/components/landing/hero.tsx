"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function Hero() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden bg-background px-6 pb-20 pt-24 md:pb-32 md:pt-36">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f01a_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f01a_1px,transparent_1px)] bg-[size:64px_64px]" />
      <div className="relative mx-auto max-w-4xl text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm text-text-muted shadow-sm">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          {t("landing.hero.badge")}
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl md:leading-tight">
          <span className="bg-gradient-to-b from-slate-900 to-blue-800 bg-clip-text text-transparent">
            {t("landing.hero.title")}
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-text-muted md:text-xl">
          {t("landing.hero.subtitle")}
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button variant="primary" size="lg" className="gap-2">
              {t("landing.hero.cta")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="#demo">
            <Button variant="outline" size="lg">
              {t("landing.hero.demo")}
            </Button>
          </Link>
        </div>
        <p className="mt-6 text-sm text-text-faint">
          {t("landing.hero.note")}
        </p>
      </div>
    </section>
  );
}
