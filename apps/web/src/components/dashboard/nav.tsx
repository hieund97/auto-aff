"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Link as LinkIcon,
  BarChart3,
  Key,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/shared/auth-provider";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

/* ------------------------------------------------------------------ */
/*  Nav links                                                          */
/* ------------------------------------------------------------------ */

const navLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Links", href: "/links", icon: LinkIcon },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "API", href: "/api-keys", icon: Key },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

/* ------------------------------------------------------------------ */
/*  Plan badge colors                                                  */
/* ------------------------------------------------------------------ */

const planBadge: Record<string, { label: string; variant: "default" | "info" | "success" | "warning" }> = {
  FREE: { label: "FREE", variant: "default" },
  PRO: { label: "PRO", variant: "info" },
  BUSINESS: { label: "BUSINESS", variant: "success" },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function DashboardNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const plan = (user?.role ?? "FREE").toUpperCase();
  const badge = planBadge[plan] ?? planBadge.FREE;

  // User initials
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((s) => s[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Left: Logo */}
        <Link href="/dashboard" className="flex items-center gap-0 text-xl font-bold">
          <span className="text-text">Auto</span>
          <span className="text-primary">Aff</span>
        </Link>

        {/* Center: Nav links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors rounded-lg",
                  isActive
                    ? "text-primary"
                    : "text-text-muted hover:text-text hover:bg-surface-hover",
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 translate-y-[calc(50%+8px)] bg-primary rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Toggles + Plan badge + Avatar + Dropdown */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <LanguageSwitcher />
          <Badge variant={badge.variant}>{badge.label}</Badge>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white transition-opacity hover:opacity-90"
              aria-label="User menu"
            >
              {initials}
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-surface py-1 shadow-lg">
                <div className="border-b border-border px-4 py-2">
                  <p className="text-sm font-medium text-text truncate">
                    {user?.name ?? "User"}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {user?.email ?? ""}
                  </p>
                </div>
                <Link
                  href="/settings"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-text-muted hover:bg-surface-hover transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Dang xuat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
