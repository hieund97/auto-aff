"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function CTA() {
  const { t } = useTranslation();
  return (
    <section className="bg-background px-6 py-20">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 px-8 py-16 text-center md:px-16">
          <h2 className="text-3xl font-bold text-white md:text-4xl">{t("landing.cta.title")}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">{t("landing.cta.subtitle")}</p>
          <div className="mt-10">
            <Link href="/register">
              <Button variant="primary" size="lg" className="gap-2 bg-blue-600 hover:bg-blue-500">
                {t("landing.cta.button")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
