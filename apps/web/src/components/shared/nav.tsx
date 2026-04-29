"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

const links = [
  { label: "Tinh nang", href: "#features" },
  { label: "Bang gia", href: "/pricing" },
  { label: "API Docs", href: "#" },
  { label: "Blog", href: "#" },
];

export function Nav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-0 text-xl font-bold">
          <span className="text-text">Auto</span>
          <span className="text-primary">Aff</span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-text-muted transition-colors hover:text-text"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <LanguageSwitcher />
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Dang nhap
            </Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="sm">
              Bat dau mien phi
            </Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="inline-flex items-center justify-center rounded-lg p-2 text-text-muted hover:bg-surface-hover md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-border bg-surface px-6 pb-4 md:hidden">
          <nav className="flex flex-col gap-3 py-4">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-text-muted transition-colors hover:text-text"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="w-full">
                Dang nhap
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm" className="w-full">
                Bat dau mien phi
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
