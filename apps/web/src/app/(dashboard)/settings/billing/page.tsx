"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, Monitor, CreditCard, Crown, Check, X } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { apiClient, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/i18n-provider";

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
        return (<Link key={tab.href} href={tab.href} className={cn("inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors", isActive ? "bg-primary text-white" : "text-text-muted hover:text-text")}><Icon className="h-4 w-4" />{tab.label}</Link>);
      })}
    </div>
  );
}

interface Subscription { id: string; plan: string; status: string; currentPeriodEnd?: string; }
interface SubscriptionHistory { id: string; plan: string; amount: number; status: string; createdAt: string; }

const PLANS = [
  { name: "FREE", label: "Free", price: "0d", period: "/thang", features: ["50 links/thang", "Analytics co ban", "1 platform"], missingFeatures: ["API access", "Bulk import", "Priority support"] },
  { name: "PRO", label: "Pro", price: "199,000d", period: "/thang", features: ["500 links/thang", "Analytics nang cao", "3 platforms", "API access", "Bulk import"], missingFeatures: ["Priority support"] },
  { name: "BUSINESS", label: "Business", price: "499,000d", period: "/thang", features: ["Unlimited links", "Analytics nang cao", "Unlimited platforms", "API access", "Bulk import", "Priority support"], missingFeatures: [] },
] as const;

function getPlanBadgeVariant(plan: string): "default" | "info" | "success" {
  switch (plan.toUpperCase()) { case "PRO": return "info"; case "BUSINESS": return "success"; default: return "default"; }
}

function formatDate(dateStr: string): string {
  try { return new Date(dateStr).toLocaleDateString("vi-VN", { year: "numeric", month: "2-digit", day: "2-digit" }); } catch { return dateStr; }
}

function CancelDialog({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (v: boolean) => void; onSuccess: () => void }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  async function handleCancel() {
    setLoading(true);
    try {
      await apiClient.post("/api/subscriptions/cancel");
      toast(t("settings.billing.cancelPlan"), "success");
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof ApiError ? `${t("common.error")}: ${err.body}` : t("common.error");
      toast(message, "error");
    } finally { setLoading(false); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{t("settings.billing.cancelPlan")}</DialogTitle>
        <DialogDescription>{t("settings.billing.cancelConfirm")} {t("settings.billing.cancelDesc")}</DialogDescription>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
          <Button className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600" onClick={handleCancel} loading={loading}>{t("settings.billing.cancelPlan")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BillingSettingsPage() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [history, setHistory] = useState<SubscriptionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState<string | null>(null);
  const currentPlan = subscription?.plan?.toUpperCase() ?? "FREE";

  const fetchSubscription = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<{ subscription: Subscription | null; history: SubscriptionHistory[] }>("/api/subscriptions/current");
      setSubscription(data.subscription);
      setHistory(data.history ?? []);
    } catch { setSubscription(null); setHistory([]); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchSubscription(); }, [fetchSubscription]);

  async function handleUpgrade(planName: string) {
    setUpgradeLoading(planName);
    try {
      const data = await apiClient.post<{ paymentIntentId?: string; url?: string }>("/api/subscriptions/checkout", { plan: planName });
      if (data.url) { window.open(data.url, "_blank"); }
      toast(t("common.loading"), "info");
    } catch (err) {
      const message = err instanceof ApiError ? `${t("common.error")}: ${err.body}` : t("common.error");
      toast(message, "error");
    } finally { setUpgradeLoading(null); }
  }

  function getStatusBadge(status: string) {
    switch (status.toLowerCase()) {
      case "active": return <Badge variant="success">{t("common.active")}</Badge>;
      case "canceled": case "cancelled": return <Badge variant="error">Cancelled</Badge>;
      case "pending": return <Badge variant="warning">Pending</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-text-muted">{t("settings.subtitle")}</p>
      </div>
      <SettingsNav />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-text" />
              <h2 className="text-base font-semibold text-text">{t("settings.billing.currentPlan")}</h2>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3"><div className="h-8 w-32 animate-pulse rounded-lg bg-surface-hover" /><div className="h-4 w-48 animate-pulse rounded-lg bg-surface-hover" /></div>
            ) : (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl font-bold text-text">{PLANS.find((p) => p.name === currentPlan)?.label ?? currentPlan}</span>
                  <Badge variant={getPlanBadgeVariant(currentPlan)}>{currentPlan}</Badge>
                </div>
                {subscription?.currentPeriodEnd && (
                  <p className="text-sm text-text-muted mb-4">{t("settings.billing.currentPeriod")} <span className="font-medium text-text">{formatDate(subscription.currentPeriodEnd)}</span></p>
                )}
                <div className="mb-4">
                  <p className="text-sm font-medium text-text mb-2">{t("settings.billing.featuresIncluded")}</p>
                  <ul className="space-y-1.5">
                    {PLANS.find((p) => p.name === currentPlan)?.features.map((f) => (<li key={f} className="flex items-center gap-2 text-sm text-text-muted"><Check className="h-4 w-4 text-green-500 shrink-0" />{f}</li>))}
                    {PLANS.find((p) => p.name === currentPlan)?.missingFeatures.map((f) => (<li key={f} className="flex items-center gap-2 text-sm text-text-faint"><X className="h-4 w-4 shrink-0" />{f}</li>))}
                  </ul>
                </div>
                {currentPlan !== "FREE" && (
                  <div className="flex items-center gap-3">
                    <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setCancelOpen(true)}>{t("settings.billing.cancelPlan")}</Button>
                    {currentPlan !== "BUSINESS" && (<Button onClick={() => handleUpgrade("BUSINESS")} loading={upgradeLoading === "BUSINESS"}>{t("settings.billing.changePlan")}</Button>)}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {!loading && currentPlan !== "BUSINESS" && (
          <div>
            <h2 className="text-lg font-semibold text-text mb-4">{currentPlan === "FREE" ? t("settings.billing.upgrade") : t("settings.billing.otherPlans")}</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {PLANS.filter((p) => p.name !== "FREE" && p.name !== currentPlan).map((plan) => (
                <Card key={plan.name} className="relative">
                  {plan.name === "PRO" && (<div className="absolute -top-3 left-4"><Badge variant="info">{t("settings.billing.popular")}</Badge></div>)}
                  <CardContent className="pt-6">
                    <h3 className="text-lg font-bold text-text">{plan.label}</h3>
                    <div className="mt-1 mb-4"><span className="text-3xl font-bold text-text">{plan.price}</span><span className="text-sm text-text-muted">{plan.period}</span></div>
                    <ul className="space-y-2 mb-6">{plan.features.map((f) => (<li key={f} className="flex items-center gap-2 text-sm text-text-muted"><Check className="h-4 w-4 text-green-500 shrink-0" />{f}</li>))}</ul>
                    <Button className="w-full" onClick={() => handleUpgrade(plan.name)} loading={upgradeLoading === plan.name}><Crown className="h-4 w-4" />{t("settings.billing.upgrade")}</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-text" />
              <h2 className="text-base font-semibold text-text">{t("settings.billing.paymentHistory")}</h2>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-3 p-6">{[1, 2, 3].map((i) => (<div key={i} className="h-10 animate-pulse rounded-lg bg-surface-hover" />))}</div>
            ) : history.length === 0 ? (
              <div className="flex items-center justify-center px-6 py-12"><p className="text-sm text-text-faint">{t("common.noData")}</p></div>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>{t("settings.billing.date")}</TableHead><TableHead>{t("settings.billing.plan")}</TableHead><TableHead>{t("settings.billing.amount")}</TableHead><TableHead>{t("settings.billing.status")}</TableHead></TableRow></TableHeader>
                <TableBody>
                  {history.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-sm">{formatDate(item.createdAt)}</TableCell>
                      <TableCell><Badge variant={getPlanBadgeVariant(item.plan)}>{item.plan.toUpperCase()}</Badge></TableCell>
                      <TableCell className="text-sm font-medium">{item.amount.toLocaleString("en-US")}d</TableCell>
                      <TableCell>{getStatusBadge(item.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
      <CancelDialog open={cancelOpen} onOpenChange={setCancelOpen} onSuccess={fetchSubscription} />
    </main>
  );
}
