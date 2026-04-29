"use client";

import Link from "next/link";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export function Footer() {
  const { t } = useTranslation();

  const columns = [
    {
      title: t("landing.footer.product"),
      links: [
        { label: t("landing.footer.features"), href: "#features" },
        { label: t("nav.pricing"), href: "/pricing" },
        { label: t("nav.apiDocs"), href: "#" },
        { label: t("landing.footer.changelog"), href: "#" },
      ],
    },
    {
      title: t("landing.footer.resources"),
      links: [
        { label: t("nav.blog"), href: "#" },
        { label: t("landing.footer.guide"), href: "#" },
        { label: t("landing.footer.contact"), href: "#" },
      ],
    },
    {
      title: t("landing.footer.legal"),
      links: [
        { label: t("landing.footer.terms"), href: "#" },
        { label: t("landing.footer.privacy"), href: "#" },
        { label: t("landing.footer.security"), href: "#" },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-surface px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="text-xl font-bold">
              <span className="text-text">Auto</span>
              <span className="text-blue-600">Aff</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-text-muted">
              {t("landing.footer.desc")}
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-text">{col.title}</h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-text-muted transition-colors hover:text-text">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-border pt-8">
          <p className="text-center text-sm text-text-faint">{t("landing.footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
