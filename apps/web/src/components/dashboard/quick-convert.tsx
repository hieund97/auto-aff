"use client";

import { useState, type FormEvent } from "react";
import { Copy, Check, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient, ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

interface ConvertResponse {
  id: string;
  shortCode: string;
  originalUrl: string;
  affiliateUrl: string;
}

export function QuickConvert() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConvertResponse | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;

    setLoading(true);
    setResult(null);

    try {
      const data = await apiClient.post<ConvertResponse>("/api/links", {
        url: trimmed,
      });
      setResult(data);
      setUrl("");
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
      await navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/r/${result.shortCode}`);
      setCopied(true);
      toast("Da copy link!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Khong the copy link", "error");
    }
  }

  return (
    <Card className="overflow-hidden">
      <form onSubmit={handleSubmit} className="flex items-center gap-0">
        <div className="flex flex-1 items-center gap-3 px-4 py-3">
          <LinkIcon className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Dan link Shopee vao day..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <Button
          type="submit"
          loading={loading}
          className="m-2 shrink-0 rounded-lg"
        >
          Chuyen doi
        </Button>
      </form>

      {result && (
        <div className="border-t border-green-200 bg-green-50 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-green-700">
                Link da duoc tao thanh cong!
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-green-900">
                {`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/r/${result.shortCode}`}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="shrink-0 gap-1.5"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-green-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Da copy" : "Copy"}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
