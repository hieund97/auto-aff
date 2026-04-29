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
import { useTranslation } from "@/lib/i18n/i18n-provider";

/* ------------------------------------------------------------------ */
/*  Settings tab navigation                                            */
/* ------------------------------------------------------------------ */

function SettingsNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const settingsTabs = [
    { label: t("settings.tabs.general"), href: "/settings", icon: Settings },
    { label: t("settings.tabs.platforms"), href: "/settings/platforms", icon: Monitor },
    { label: t("settings.tabs.billing"), href: "/settings/billing", icon: CreditCard },
  ];

  return (
    <div className="mb-6 inline-flex rounded-lg border border-border bg-surface p-0.5">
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
                ? "bg-primary text-white"
                : "text-text-muted hover:text-text",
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

function AddPlatformDialog({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (v: boolean) => void; onSuccess: () => void }) {
  const { toast } = useToast();
  const { t } = useTranslation();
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
      toast(t("common.save"), "success");
      onSuccess();
      handleClose();
    } catch (err) {
      const message = err instanceof ApiError ? `${t("common.error")}: ${err.body}` : t("common.error");
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogTitle>{t("settings.platforms.addPlatform")}</DialogTitle>
        <DialogDescription>{t("settings.platforms.addDesc")}</DialogDescription>
        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="platform-select" className="block text-sm font-medium text-text">{t("settings.platforms.selectPlatform")}</label>
            <select id="platform-select" value={platform} onChange={(e) => setPlatform(e.target.value)} className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1">
              {PLATFORMS.map((p) => (<option key={p.value} value={p.value}>{p.label}</option>))}
            </select>
          </div>
          <Input label={t("settings.platforms.affiliateId")} value={affiliateId} onChange={(e) => setAffiliateId(e.target.value)} placeholder="VD: shop_aff_12345" />
          <Input label={t("settings.platforms.apiKey")} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="" />
          <Input label={t("settings.platforms.apiSecret")} type="password" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} placeholder="API Secret" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>{t("common.cancel")}</Button>
          <Button onClick={handleSubmit} loading={loading} disabled={!affiliateId.trim()}>{t("common.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Delete confirmation dialog                                         */
/* ------------------------------------------------------------------ */

function DeletePlatformDialog({ open, onOpenChange, config, onSuccess }: { open: boolean; onOpenChange: (v: boolean) => void; config: PlatformConfig | null; onSuccess: () => void }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!config) return;
    setLoading(true);
    try {
      await apiClient.delete(`/api/platform-configs/${config.id}`);
      toast(t("settings.platforms.deletePlatform"), "success");
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof ApiError ? `${t("common.error")}: ${err.body}` : t("common.error");
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{t("settings.platforms.deletePlatform")}</DialogTitle>
        <DialogDescription>{t("settings.platforms.deleteConfirm")}</DialogDescription>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
          <Button className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600" onClick={handleDelete} loading={loading}>{t("common.delete")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Platform config item                                               */
/* ------------------------------------------------------------------ */

function PlatformItem({ config, onDelete }: { config: PlatformConfig; onDelete: (config: PlatformConfig) => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-hover">
          <ShoppingBag className="h-5 w-5 text-text-muted" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-text">{getPlatformLabel(config.platform)}</p>
            {config.verified ? (
              <Badge variant="success"><CheckCircle className="mr-1 h-3 w-3" />{t("settings.platforms.verified")}</Badge>
            ) : (
              <Badge variant="warning"><AlertCircle className="mr-1 h-3 w-3" />{t("settings.platforms.pendingVerification")}</Badge>
            )}
          </div>
          <p className="text-xs text-text-muted">{t("settings.platforms.affiliateId")}: {config.affiliateId}</p>
        </div>
      </div>
      <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-700" onClick={() => onDelete(config)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty state                                                        */
/* ------------------------------------------------------------------ */

function EmptyState({ onAdd }: { onAdd: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 mb-4">
        <Shield className="h-8 w-8 text-blue-500" />
      </div>
      <h3 className="text-lg font-semibold text-text mb-1">{t("settings.platforms.emptyTitle")}</h3>
      <p className="text-sm text-text-muted mb-6 text-center max-w-sm">{t("settings.platforms.emptyDesc")}</p>
      <Button onClick={onAdd}><Plus className="h-4 w-4" />{t("settings.platforms.addPlatform")}</Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function PlatformsSettingsPage() {
  const { toast } = useToast();
  const { t } = useTranslation();

  const [configs, setConfigs] = useState<PlatformConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PlatformConfig | null>(null);

  const fetchConfigs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<PlatformConfig[]>("/api/platform-configs");
      setConfigs(data);
    } catch {
      toast(t("common.error"), "error");
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  }, [toast, t]);

  useEffect(() => { fetchConfigs(); }, [fetchConfigs]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-text-muted">{t("settings.subtitle")}</p>
      </div>
      <SettingsNav />
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-text">{t("settings.platforms.title")}</h2>
        {configs.length > 0 && (<Button size="sm" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" />{t("settings.platforms.addPlatform")}</Button>)}
      </div>
      {loading ? (
        <Card><CardContent><div className="space-y-3">{[1, 2, 3].map((i) => (<div key={i} className="h-16 animate-pulse rounded-lg bg-surface-hover" />))}</div></CardContent></Card>
      ) : configs.length === 0 ? (
        <EmptyState onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="space-y-3">{configs.map((config) => (<PlatformItem key={config.id} config={config} onDelete={(c) => setDeleteTarget(c)} />))}</div>
      )}
      <AddPlatformDialog open={addOpen} onOpenChange={setAddOpen} onSuccess={fetchConfigs} />
      <DeletePlatformDialog open={deleteTarget !== null} onOpenChange={(v) => { if (!v) setDeleteTarget(null); }} config={deleteTarget} onSuccess={() => { setDeleteTarget(null); fetchConfigs(); }} />
    </main>
  );
}
