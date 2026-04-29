"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  Plus,
  Upload,
  Copy,
  Check,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { LinkTable, type LinkItem } from "@/components/dashboard/link-table";
import { useToast } from "@/components/ui/toast";
import { apiClient, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/i18n-provider";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface LinksResponse {
  data: LinkItem[];
  total: number;
  page: number;
  limit: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
function toShortUrl(code: string) {
  return `${API_URL}/r/${code}`;
}

interface ConvertResponse {
  id: string;
  shortCode: string;
  originalUrl: string;
}

interface BulkResult {
  url: string;
  shortCode?: string;
  error?: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const PLATFORMS = ["all", "shopee", "tiktok", "lazada"] as const;
type Platform = (typeof PLATFORMS)[number];

const PLATFORM_LABELS: Record<Platform, string> = {
  all: "All",
  shopee: "Shopee",
  tiktok: "TikTok",
  lazada: "Lazada",
};

const PAGE_LIMIT = 20;

/* ------------------------------------------------------------------ */
/*  New Link Dialog                                                    */
/* ------------------------------------------------------------------ */

function NewLinkDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConvertResponse | null>(null);
  const [copied, setCopied] = useState(false);

  function handleClose() {
    if (result) {
      onSuccess();
    }
    setUrl("");
    setResult(null);
    setCopied(false);
    onOpenChange(false);
  }

  async function handleConvert() {
    const trimmed = url.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const data = await apiClient.post<ConvertResponse>("/api/links", {
        url: trimmed,
      });
      setResult(data);
      toast(t("dashboard.quickConvert.success"), "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${t("common.error")}: ${err.body}`
          : t("dashboard.quickConvert.convertError");
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(toShortUrl(result.shortCode));
      setCopied(true);
      toast(t("common.copied"), "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(t("dashboard.quickConvert.copyError"), "error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogTitle>{t("links.newLinkTitle")}</DialogTitle>
        <DialogDescription>
          {t("links.newLinkDesc")}
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {!result ? (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-link-url"
                  className="block text-sm font-medium text-text"
                >
                  {t("links.productUrl")}
                </label>
                <input
                  id="new-link-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://shopee.vn/product/..."
                  className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleConvert();
                  }}
                />
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  onClick={handleConvert}
                  loading={loading}
                  disabled={!url.trim()}
                >
                  {t("dashboard.quickConvert.convert")}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="text-xs font-medium text-green-700 mb-1">
                  {t("dashboard.quickConvert.success")}
                </p>
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-semibold text-green-900">
                    {toShortUrl(result.shortCode)}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-green-300 bg-surface px-3 py-1.5 text-sm font-medium text-green-700 hover:bg-green-50 transition-colors"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? t("common.copied") : t("common.copy")}
                  </button>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleClose}>{t("common.close")}</Button>
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Bulk Import Dialog                                                 */
/* ------------------------------------------------------------------ */

function BulkImportDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [urls, setUrls] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BulkResult[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  function handleClose() {
    if (results.length > 0) {
      onSuccess();
    }
    setUrls("");
    setResults([]);
    setCopiedIdx(null);
    onOpenChange(false);
  }

  async function handleConvertAll() {
    const lines = urls
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    setLoading(true);
    try {
      const data = await apiClient.post<BulkResult[]>("/api/links/bulk", {
        urls: lines,
      });
      setResults(data);
      const successes = data.filter((r) => r.shortCode).length;
      const errors = data.filter((r) => r.error).length;
      toast(
        errors > 0
          ? t("links.convertedWithErrors", { success: String(successes), errors: String(errors) })
          : t("links.converted", { success: String(successes) }),
        errors > 0 ? "info" : "success",
      );
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${t("common.error")}: ${err.body}`
          : t("dashboard.quickConvert.convertError");
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyResult(shortUrl: string, idx: number) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedIdx(idx);
      toast(t("common.copied"), "success");
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      toast(t("dashboard.quickConvert.copyError"), "error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogTitle>{t("links.bulkTitle")}</DialogTitle>
        <DialogDescription>
          {t("links.bulkDesc")}
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {results.length === 0 ? (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="bulk-urls"
                  className="block text-sm font-medium text-text"
                >
                  URLs
                </label>
                <textarea
                  id="bulk-urls"
                  value={urls}
                  onChange={(e) => setUrls(e.target.value)}
                  placeholder={"https://shopee.vn/product/1\nhttps://shopee.vn/product/2\nhttps://shopee.vn/product/3"}
                  rows={6}
                  className="flex w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 resize-none"
                />
                <p className="text-xs text-text-muted">
                  {urls.split("\n").filter((l) => l.trim()).length} URL(s)
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  {t("common.cancel")}
                </Button>
                <Button
                  onClick={handleConvertAll}
                  loading={loading}
                  disabled={!urls.trim()}
                >
                  {t("links.convertAll")}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <div className="max-h-64 overflow-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-surface-hover border-b border-border">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium uppercase text-text-muted">
                        {t("links.originalUrl")}
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium uppercase text-text-muted">
                        {t("links.result")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {results.map((r, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <span className="truncate block max-w-[200px] text-text-muted">
                            {r.url}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          {r.shortCode ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-primary truncate max-w-[160px]">
                                {toShortUrl(r.shortCode)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyResult(toShortUrl(r.shortCode!), i)
                                }
                                className="rounded p-1 text-text-faint hover:bg-surface-hover hover:text-text transition-colors"
                              >
                                {copiedIdx === i ? (
                                  <Check className="h-3.5 w-3.5 text-green-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          ) : (
                            <span className="text-red-500 text-xs">
                              {r.error ?? t("links.unknownError")}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DialogFooter>
                <Button onClick={handleClose}>{t("common.close")}</Button>
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty state                                                        */
/* ------------------------------------------------------------------ */

function EmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 mb-4">
        <ExternalLink className="h-8 w-8 text-blue-500" />
      </div>
      <h3 className="text-lg font-semibold text-text mb-1">
        {t("links.emptyTitle")}
      </h3>
      <p className="text-sm text-text-muted mb-6">
        {t("links.emptyDesc")}
      </p>
      <Button onClick={onCreateClick}>
        <Plus className="h-4 w-4" />
        {t("links.createFirst")}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function LinksPage() {
  const { toast } = useToast();
  const { t } = useTranslation();

  // State
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState<Platform>("all");
  const [search, setSearch] = useState("");
  const [newLinkOpen, setNewLinkOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);

  // Debounce search
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [search]);

  // Fetch links
  const fetchLinks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (platform !== "all") params.set("platform", platform);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const data = await apiClient.get<LinksResponse>(
        `/api/links?${params.toString()}`,
      );
      setLinks(data.data);
      setTotal(data.total);
    } catch {
      toast(t("common.error"), "error");
      setLinks([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, platform, debouncedSearch, toast, t]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [platform]);

  // Handlers
  async function handleToggle(id: string, active: boolean) {
    try {
      await apiClient.patch(`/api/links/${id}`, { active });
      setLinks((prev) =>
        prev.map((l) => (l.id === id ? { ...l, active } : l)),
      );
      toast(active ? t("links.linkEnabled") : t("links.linkDisabled"), "success");
    } catch {
      toast(t("common.error"), "error");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiClient.delete(`/api/links/${id}`);
      setLinks((prev) => prev.filter((l) => l.id !== id));
      setTotal((prev) => prev - 1);
      toast(t("links.linkDeleted"), "success");
    } catch {
      toast(t("common.error"), "error");
    }
  }

  function handleRefresh() {
    fetchLinks();
  }

  // Pagination
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));
  const showFrom = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const showTo = Math.min(page * PAGE_LIMIT, total);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">{t("links.title")}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {t("links.subtitle")}
        </p>
      </div>

      {/* Action bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Search + Platform filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-faint" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("links.searchPlaceholder")}
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 sm:w-64"
            />
          </div>

          {/* Platform filter tabs */}
          <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  platform === p
                    ? "bg-primary text-white"
                    : "text-text-muted hover:text-text",
                )}
              >
                {PLATFORM_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setBulkImportOpen(true)}
          >
            <Upload className="h-4 w-4" />
            {t("links.bulkImport")}
          </Button>
          <Button size="sm" onClick={() => setNewLinkOpen(true)}>
            <Plus className="h-4 w-4" />
            {t("links.newLink")}
          </Button>
        </div>
      </div>

      {/* Table or empty state */}
      {!loading && links.length === 0 && !debouncedSearch && platform === "all" ? (
        <EmptyState onCreateClick={() => setNewLinkOpen(true)} />
      ) : (
        <Card>
          <LinkTable
            links={links}
            loading={loading}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />

          {/* Pagination */}
          {!loading && total > 0 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3">
              <p className="text-sm text-text-muted">
                {t("common.showing", { from: showFrom, to: showTo, total })}
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t("common.prev")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("common.next")}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* No results for search/filter */}
          {!loading && links.length === 0 && (debouncedSearch || platform !== "all") && (
            <div className="flex items-center justify-center px-6 py-12">
              <p className="text-sm text-text-faint">
                {t("links.noMatch")}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Dialogs */}
      <NewLinkDialog
        open={newLinkOpen}
        onOpenChange={setNewLinkOpen}
        onSuccess={handleRefresh}
      />
      <BulkImportDialog
        open={bulkImportOpen}
        onOpenChange={setBulkImportOpen}
        onSuccess={handleRefresh}
      />
    </main>
  );
}
