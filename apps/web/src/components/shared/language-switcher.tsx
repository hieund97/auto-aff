"use client";
import { Globe } from "lucide-react";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function LanguageSwitcher() {
  const { locale, setLocale } = useTranslation();
  const next = locale === "vi" ? "en" : "vi";
  const label = locale === "vi" ? "EN" : "VI";

  return (
    <button
      onClick={() => setLocale(next)}
      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
      aria-label={`Switch to ${label}`}
      title={`Switch to ${label}`}
    >
      <Globe className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}
