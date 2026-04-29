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
      toast("Link da duoc tao thanh cong!", "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the chuyen doi link. Vui long thu lai.";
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
      toast("Da copy!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Khong the copy link", "error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogTitle>Tao link moi</DialogTitle>
        <DialogDescription>
          Dan link san pham vao day de tao affiliate link.
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {!result ? (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-link-url"
                  className="block text-sm font-medium text-slate-900"
                >
                  URL san pham
                </label>
                <input
                  id="new-link-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://shopee.vn/product/..."
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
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
                  Huy
                </Button>
                <Button
                  onClick={handleConvert}
                  loading={loading}
                  disabled={!url.trim()}
                >
                  Chuyen doi
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="text-xs font-medium text-green-700 mb-1">
                  Link da duoc tao thanh cong!
                </p>
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-semibold text-green-900">
                    {toShortUrl(result.shortCode)}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-green-300 bg-white px-3 py-1.5 text-sm font-medium text-green-700 hover:bg-green-50 transition-colors"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Da copy" : "Copy"}
                  </button>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleClose}>Dong</Button>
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
        `Da chuyen doi ${successes} link${errors > 0 ? `, ${errors} loi` : ""}`,
        errors > 0 ? "info" : "success",
      );
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the chuyen doi links. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyResult(shortUrl: string, idx: number) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedIdx(idx);
      toast("Da copy!", "success");
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      toast("Khong the copy link", "error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogTitle>Bulk Import</DialogTitle>
        <DialogDescription>
          Dan nhieu URL (moi dong mot link) de chuyen doi hang loat.
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {results.length === 0 ? (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="bulk-urls"
                  className="block text-sm font-medium text-slate-900"
                >
                  URLs
                </label>
                <textarea
                  id="bulk-urls"
                  value={urls}
                  onChange={(e) => setUrls(e.target.value)}
                  placeholder={"https://shopee.vn/product/1\nhttps://shopee.vn/product/2\nhttps://shopee.vn/product/3"}
                  rows={6}
                  className="flex w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 resize-none"
                />
                <p className="text-xs text-slate-500">
                  {urls.split("\n").filter((l) => l.trim()).length} URL(s)
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Huy
                </Button>
                <Button
                  onClick={handleConvertAll}
                  loading={loading}
                  disabled={!urls.trim()}
                >
                  Chuyen doi tat ca
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium uppercase text-slate-500">
                        URL goc
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium uppercase text-slate-500">
                        Ket qua
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.map((r, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <span className="truncate block max-w-[200px] text-slate-600">
                            {r.url}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          {r.shortCode ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-blue-600 truncate max-w-[160px]">
                                {toShortUrl(r.shortCode)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyResult(toShortUrl(r.shortCode!), i)
                                }
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors"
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
                              {r.error ?? "Loi khong xac dinh"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DialogFooter>
                <Button onClick={handleClose}>Dong</Button>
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
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 mb-4">
        <ExternalLink className="h-8 w-8 text-blue-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-1">
        Chua co link nao
      </h3>
      <p className="text-sm text-slate-500 mb-6">
        Tao link dau tien de bat dau kiem hoa hong!
      </p>
      <Button onClick={onCreateClick}>
        <Plus className="h-4 w-4" />
        Tao link dau tien
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function LinksPage() {
  const { toast } = useToast();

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
      toast("Khong the tai danh sach links", "error");
      setLinks([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, platform, debouncedSearch, toast]);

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
      toast(active ? "Link da duoc bat" : "Link da duoc tat", "success");
    } catch {
      toast("Khong the cap nhat trang thai link", "error");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiClient.delete(`/api/links/${id}`);
      setLinks((prev) => prev.filter((l) => l.id !== id));
      setTotal((prev) => prev - 1);
      toast("Link da duoc xoa", "success");
    } catch {
      toast("Khong the xoa link", "error");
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
        <h1 className="text-2xl font-bold text-slate-900">Links</h1>
        <p className="mt-1 text-sm text-slate-500">
          Quan ly tat ca affiliate links cua ban.
        </p>
      </div>

      {/* Action bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Search + Platform filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tim kiem link..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 sm:w-64"
            />
          </div>

          {/* Platform filter tabs */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  platform === p
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:text-slate-900",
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
            Bulk Import
          </Button>
          <Button size="sm" onClick={() => setNewLinkOpen(true)}>
            <Plus className="h-4 w-4" />
            New Link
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
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
              <p className="text-sm text-slate-500">
                Showing {showFrom}-{showTo} of {total} links
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* No results for search/filter */}
          {!loading && links.length === 0 && (debouncedSearch || platform !== "all") && (
            <div className="flex items-center justify-center px-6 py-12">
              <p className="text-sm text-slate-400">
                Khong tim thay link nao phu hop.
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
