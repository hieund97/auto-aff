"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, Check, ExternalLink, MoreHorizontal, Trash2, Edit3, BarChart2, Power } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { cn, formatShortNumber, formatCurrency } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export interface LinkItem {
  id: string;
  name: string;
  originalUrl: string;
  shortCode: string;
  platform: "shopee" | "tiktok" | "lazada";
  clicks: number;
  revenue: number;
  active: boolean;
  imageUrl?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
function shortUrl(code: string) { return `${API_URL}/r/${code}`; }

interface LinkTableProps {
  links: LinkItem[];
  loading: boolean;
  onToggle: (id: string, active: boolean) => void;
  onDelete: (id: string) => void;
}

const platformStyles: Record<string, { label: string; className: string }> = {
  shopee: { label: "Shopee", className: "bg-orange-50 text-orange-700" },
  tiktok: { label: "TikTok", className: "bg-slate-900 text-white" },
  lazada: { label: "Lazada", className: "bg-blue-50 text-blue-700" },
};

function ActionsMenu({ link, onToggle, onDelete }: { link: LinkItem; onToggle: (id: string, active: boolean) => void; onDelete: (id: string) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) { setOpen(false); }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const items = [
    { label: t("links.table.viewAnalytics"), icon: BarChart2, onClick: () => setOpen(false) },
    { label: t("links.table.editTags"), icon: Edit3, onClick: () => setOpen(false) },
    { label: link.active ? t("links.table.disableLink") : t("links.table.enableLink"), icon: Power, onClick: () => { onToggle(link.id, !link.active); setOpen(false); } },
    { label: t("common.delete"), icon: Trash2, onClick: () => { onDelete(link.id); setOpen(false); }, danger: true },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button type="button" onClick={() => setOpen(!open)} className="rounded-lg p-1.5 text-text-faint hover:bg-surface-hover hover:text-text transition-colors" aria-label="Actions">
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border border-border bg-surface py-1 shadow-lg">
          {items.map((item) => (
            <button key={item.label} type="button" onClick={item.onClick} className={cn("flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors", item.danger ? "text-red-600 hover:bg-red-50" : "text-text hover:bg-surface-hover")}>
              <item.icon className="h-4 w-4" />{item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast(t("common.copied"), "success");
      setTimeout(() => setCopied(false), 2000);
    } catch { toast(t("dashboard.quickConvert.copyError"), "error"); }
  }
  return (
    <button type="button" onClick={handleCopy} className="rounded p-1 text-text-faint hover:bg-surface-hover hover:text-text transition-colors" aria-label="Copy link">
      {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function LinkTableSkeleton() {
  const { t } = useTranslation();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("links.table.product")}</TableHead>
          <TableHead>{t("links.table.shortLink")}</TableHead>
          <TableHead className="hidden md:table-cell">{t("links.table.platform")}</TableHead>
          <TableHead className="hidden sm:table-cell">{t("links.table.clicks")}</TableHead>
          <TableHead className="hidden lg:table-cell">{t("links.table.revenue")}</TableHead>
          <TableHead className="hidden sm:table-cell">{t("links.table.status")}</TableHead>
          <TableHead className="w-12" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 5 }).map((_, i) => (
          <TableRow key={i}>
            <TableCell><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded" /><div className="space-y-1.5"><Skeleton className="h-3.5 w-32" /><Skeleton className="h-3 w-48" /></div></div></TableCell>
            <TableCell><Skeleton className="h-3.5 w-28" /></TableCell>
            <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-16" /></TableCell>
            <TableCell className="hidden sm:table-cell"><Skeleton className="h-3.5 w-10" /></TableCell>
            <TableCell className="hidden lg:table-cell"><Skeleton className="h-3.5 w-16" /></TableCell>
            <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-14" /></TableCell>
            <TableCell><Skeleton className="h-6 w-6" /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function LinkTable({ links, loading, onToggle, onDelete }: LinkTableProps) {
  const { t } = useTranslation();

  if (loading) { return <LinkTableSkeleton />; }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("links.table.product")}</TableHead>
          <TableHead>{t("links.table.shortLink")}</TableHead>
          <TableHead className="hidden md:table-cell">{t("links.table.platform")}</TableHead>
          <TableHead className="hidden sm:table-cell">{t("links.table.clicks")}</TableHead>
          <TableHead className="hidden lg:table-cell">{t("links.table.revenue")}</TableHead>
          <TableHead className="hidden sm:table-cell">{t("links.table.status")}</TableHead>
          <TableHead className="w-12" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {links.map((link) => {
          const platform = platformStyles[link.platform] ?? platformStyles.shopee;
          return (
            <TableRow key={link.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {link.imageUrl ? (<img src={link.imageUrl} alt={link.name} className="h-8 w-8 rounded object-cover" />) : (<div className="flex h-8 w-8 items-center justify-center rounded bg-surface-hover"><ExternalLink className="h-4 w-4 text-text-faint" /></div>)}
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-text">{link.name}</p><p className="truncate text-xs text-text-muted max-w-[200px]">{link.originalUrl}</p></div>
                </div>
              </TableCell>
              <TableCell><div className="flex items-center gap-1.5"><span className="truncate text-sm text-primary max-w-[140px]">{shortUrl(link.shortCode)}</span><CopyButton text={shortUrl(link.shortCode)} /></div></TableCell>
              <TableCell className="hidden md:table-cell"><Badge className={platform.className}>{platform.label}</Badge></TableCell>
              <TableCell className="hidden sm:table-cell"><span className="text-sm font-medium text-text">{formatShortNumber(link.clicks)}</span></TableCell>
              <TableCell className="hidden lg:table-cell"><span className="text-sm font-medium text-text">{formatCurrency(link.revenue)}</span></TableCell>
              <TableCell className="hidden sm:table-cell"><Badge variant={link.active ? "success" : "default"}>{link.active ? t("common.active") : t("common.inactive")}</Badge></TableCell>
              <TableCell><ActionsMenu link={link} onToggle={onToggle} onDelete={onDelete} /></TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
