"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Plus,
  Trash2,
  Settings,
  Monitor,
  CreditCard,
  Shield,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { apiClient, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Settings tab navigation                                            */
/* ------------------------------------------------------------------ */

const settingsTabs = [
  { label: "Chung", href: "/settings", icon: Settings },
  { label: "Platforms", href: "/settings/platforms", icon: Monitor },
  { label: "Thanh toan", href: "/settings/billing", icon: CreditCard },
] as const;

function SettingsNav() {
  const pathname = usePathname();

  return (
    <div className="mb-6 inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
      {settingsTabs.map((tab) => {
        const isActive = pathname === tab.href;
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PlatformConfig {
  id: string;
  platform: string;
  affiliateId: string;
  apiKey?: string;
  verified: boolean;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Platform constants                                                 */
/* ------------------------------------------------------------------ */

const PLATFORMS = [
  { value: "shopee", label: "Shopee" },
  { value: "tiktok", label: "TikTok Shop" },
  { value: "lazada", label: "Lazada" },
] as const;

function getPlatformLabel(value: string): string {
  return PLATFORMS.find((p) => p.value === value)?.label ?? value;
}

/* ------------------------------------------------------------------ */
/*  Add platform dialog                                                */
/* ------------------------------------------------------------------ */

function AddPlatformDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [platform, setPlatform] = useState("shopee");
  const [affiliateId, setAffiliateId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [loading, setLoading] = useState(false);

  function handleClose() {
    setPlatform("shopee");
    setAffiliateId("");
    setApiKey("");
    setApiSecret("");
    onOpenChange(false);
  }

  async function handleSubmit() {
    if (!affiliateId.trim()) return;

    setLoading(true);
    try {
      await apiClient.post("/api/platform-configs", {
        platform,
        affiliateId: affiliateId.trim(),
        ...(apiKey.trim() && { apiKey: apiKey.trim() }),
        ...(apiSecret.trim() && { apiSecret: apiSecret.trim() }),
      });
      toast("Platform da duoc them thanh cong!", "success");
      onSuccess();
      handleClose();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the them platform. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogTitle>Them platform</DialogTitle>
        <DialogDescription>
          Cau hinh platform affiliate moi de tu dong chuyen doi link.
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {/* Platform select */}
          <div className="space-y-1.5">
            <label
              htmlFor="platform-select"
              className="block text-sm font-medium text-slate-900"
            >
              Platform
            </label>
            <select
              id="platform-select"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
            >
              {PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Affiliate ID"
            value={affiliateId}
            onChange={(e) => setAffiliateId(e.target.value)}
            placeholder="VD: shop_aff_12345"
          />

          <Input
            label="API Key (tuy chon)"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="De dong bo hoa hong"
            helperText="Chi can neu ban muon dong bo hoa hong tu dong"
          />

          <Input
            label="API Secret (tuy chon)"
            type="password"
            value={apiSecret}
            onChange={(e) => setApiSecret(e.target.value)}
            placeholder="API Secret"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Huy
          </Button>
          <Button
            onClick={handleSubmit}
            loading={loading}
            disabled={!affiliateId.trim()}
          >
            Luu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Delete confirmation dialog                                         */
/* ------------------------------------------------------------------ */

function DeletePlatformDialog({
  open,
  onOpenChange,
  config,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  config: PlatformConfig | null;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!config) return;

    setLoading(true);
    try {
      await apiClient.delete(`/api/platform-configs/${config.id}`);
      toast("Platform da duoc xoa.", "success");
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the xoa platform. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Xoa platform</DialogTitle>
        <DialogDescription>
          Ban co chac chan muon xoa cau hinh {config ? getPlatformLabel(config.platform) : ""}? Cac link da tao se khong bi anh huong.
        </DialogDescription>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Huy
          </Button>
          <Button
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
            onClick={handleDelete}
            loading={loading}
          >
            Xoa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Platform config item                                               */
/* ------------------------------------------------------------------ */

function PlatformItem({
  config,
  onDelete,
}: {
  config: PlatformConfig;
  onDelete: (config: PlatformConfig) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        {/* Platform icon */}
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
          <ShoppingBag className="h-5 w-5 text-slate-600" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">
              {getPlatformLabel(config.platform)}
            </p>
            {config.verified ? (
              <Badge variant="success">
                <CheckCircle className="mr-1 h-3 w-3" />
                Da xac minh
              </Badge>
            ) : (
              <Badge variant="warning">
                <AlertCircle className="mr-1 h-3 w-3" />
                Cho xac minh
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Affiliate ID: {config.affiliateId}
          </p>
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="text-red-500 hover:bg-red-50 hover:text-red-700"
        onClick={() => onDelete(config)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty state                                                        */
/* ------------------------------------------------------------------ */

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 mb-4">
        <Shield className="h-8 w-8 text-blue-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-1">
        Chua cau hinh platform nao
      </h3>
      <p className="text-sm text-slate-500 mb-6 text-center max-w-sm">
        Them platform affiliate de bat dau tu dong chuyen doi link va theo doi
        hoa hong.
      </p>
      <Button onClick={onAdd}>
        <Plus className="h-4 w-4" />
        Them platform
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function PlatformsSettingsPage() {
  const { toast } = useToast();

  const [configs, setConfigs] = useState<PlatformConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PlatformConfig | null>(null);

  const fetchConfigs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<PlatformConfig[]>(
        "/api/platform-configs",
      );
      setConfigs(data);
    } catch {
      toast("Khong the tai danh sach platform.", "error");
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Quan ly tai khoan va cau hinh cua ban.
        </p>
      </div>

      {/* Tab navigation */}
      <SettingsNav />

      {/* Action bar */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Platform configs
        </h2>
        {configs.length > 0 && (
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Them platform
          </Button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <Card>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : configs.length === 0 ? (
        <EmptyState onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="space-y-3">
          {configs.map((config) => (
            <PlatformItem
              key={config.id}
              config={config}
              onDelete={(c) => setDeleteTarget(c)}
            />
          ))}
        </div>
      )}

      {/* Add platform dialog */}
      <AddPlatformDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSuccess={fetchConfigs}
      />

      {/* Delete confirmation dialog */}
      <DeletePlatformDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => {
          if (!v) setDeleteTarget(null);
        }}
        config={deleteTarget}
        onSuccess={() => {
          setDeleteTarget(null);
          fetchConfigs();
        }}
      />
    </main>
  );
}
