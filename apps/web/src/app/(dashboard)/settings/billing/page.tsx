"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings,
  Monitor,
  CreditCard,
  Crown,
  Check,
  X,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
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

interface Subscription {
  id: string;
  plan: string;
  status: string;
  currentPeriodEnd?: string;
}

interface SubscriptionHistory {
  id: string;
  plan: string;
  amount: number;
  status: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Plan definitions                                                   */
/* ------------------------------------------------------------------ */

const PLANS = [
  {
    name: "FREE",
    label: "Free",
    price: "0d",
    period: "/thang",
    features: [
      "50 links/thang",
      "Analytics co ban",
      "1 platform",
    ],
    missingFeatures: [
      "API access",
      "Bulk import",
      "Priority support",
    ],
  },
  {
    name: "PRO",
    label: "Pro",
    price: "199,000d",
    period: "/thang",
    features: [
      "500 links/thang",
      "Analytics nang cao",
      "3 platforms",
      "API access",
      "Bulk import",
    ],
    missingFeatures: [
      "Priority support",
    ],
  },
  {
    name: "BUSINESS",
    label: "Business",
    price: "499,000d",
    period: "/thang",
    features: [
      "Unlimited links",
      "Analytics nang cao",
      "Unlimited platforms",
      "API access",
      "Bulk import",
      "Priority support",
    ],
    missingFeatures: [],
  },
] as const;

function getPlanBadgeVariant(plan: string): "default" | "info" | "success" {
  switch (plan.toUpperCase()) {
    case "PRO":
      return "info";
    case "BUSINESS":
      return "success";
    default:
      return "default";
  }
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

/* ------------------------------------------------------------------ */
/*  Cancel subscription dialog                                         */
/* ------------------------------------------------------------------ */

function CancelDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    setLoading(true);
    try {
      await apiClient.post("/api/subscriptions/cancel");
      toast("Goi dich vu da duoc huy.", "success");
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the huy goi. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Huy goi dich vu</DialogTitle>
        <DialogDescription>
          Ban co chac chan muon huy goi? Ban se mat quyen truy cap cac tinh nang
          cao cap khi ky hien tai ket thuc.
        </DialogDescription>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Giu goi
          </Button>
          <Button
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
            onClick={handleCancel}
            loading={loading}
          >
            Huy goi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function BillingSettingsPage() {
  const { toast } = useToast();

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [history, setHistory] = useState<SubscriptionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState<string | null>(null);

  const currentPlan = subscription?.plan?.toUpperCase() ?? "FREE";

  const fetchSubscription = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<{
        subscription: Subscription | null;
        history: SubscriptionHistory[];
      }>("/api/subscriptions/current");
      setSubscription(data.subscription);
      setHistory(data.history ?? []);
    } catch {
      // If no subscription found, user is on free plan
      setSubscription(null);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  async function handleUpgrade(planName: string) {
    setUpgradeLoading(planName);
    try {
      const data = await apiClient.post<{ paymentIntentId?: string; url?: string }>(
        "/api/subscriptions/checkout",
        { plan: planName },
      );
      if (data.url) {
        window.open(data.url, "_blank");
      } else if (data.paymentIntentId) {
        toast(
          `Payment Intent ID: ${data.paymentIntentId}. Vui long hoan thanh thanh toan.`,
          "info",
        );
      }
      toast("Dang chuyen den trang thanh toan...", "info");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the khoi tao thanh toan. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setUpgradeLoading(null);
    }
  }

  function getStatusBadge(status: string) {
    switch (status.toLowerCase()) {
      case "active":
        return <Badge variant="success">Active</Badge>;
      case "canceled":
      case "cancelled":
        return <Badge variant="error">Cancelled</Badge>;
      case "pending":
        return <Badge variant="warning">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  }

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

      <div className="space-y-6">
        {/* Current plan card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Goi hien tai
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <div className="h-8 w-32 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-48 animate-pulse rounded-lg bg-slate-100" />
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl font-bold text-slate-900">
                    {PLANS.find((p) => p.name === currentPlan)?.label ?? currentPlan}
                  </span>
                  <Badge variant={getPlanBadgeVariant(currentPlan)}>
                    {currentPlan}
                  </Badge>
                </div>

                {subscription?.currentPeriodEnd && (
                  <p className="text-sm text-slate-500 mb-4">
                    Ky hien tai ket thuc:{" "}
                    <span className="font-medium text-slate-700">
                      {formatDate(subscription.currentPeriodEnd)}
                    </span>
                  </p>
                )}

                {/* Features of current plan */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-slate-700 mb-2">
                    Tinh nang bao gom:
                  </p>
                  <ul className="space-y-1.5">
                    {PLANS.find((p) => p.name === currentPlan)?.features.map(
                      (f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2 text-sm text-slate-600"
                        >
                          <Check className="h-4 w-4 text-green-500 shrink-0" />
                          {f}
                        </li>
                      ),
                    )}
                    {PLANS.find((p) => p.name === currentPlan)?.missingFeatures.map(
                      (f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2 text-sm text-slate-400"
                        >
                          <X className="h-4 w-4 shrink-0" />
                          {f}
                        </li>
                      ),
                    )}
                  </ul>
                </div>

                {/* Actions based on current plan */}
                {currentPlan !== "FREE" && (
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setCancelOpen(true)}
                    >
                      Huy goi
                    </Button>
                    {currentPlan !== "BUSINESS" && (
                      <Button
                        onClick={() => handleUpgrade("BUSINESS")}
                        loading={upgradeLoading === "BUSINESS"}
                      >
                        Doi goi
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upgrade cards (show if free or not business) */}
        {!loading && currentPlan !== "BUSINESS" && (
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              {currentPlan === "FREE" ? "Nang cap" : "Cac goi khac"}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {PLANS.filter((p) => p.name !== "FREE" && p.name !== currentPlan).map(
                (plan) => (
                  <Card key={plan.name} className="relative">
                    {plan.name === "PRO" && (
                      <div className="absolute -top-3 left-4">
                        <Badge variant="info">Pho bien</Badge>
                      </div>
                    )}
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-bold text-slate-900">
                        {plan.label}
                      </h3>
                      <div className="mt-1 mb-4">
                        <span className="text-3xl font-bold text-slate-900">
                          {plan.price}
                        </span>
                        <span className="text-sm text-slate-500">
                          {plan.period}
                        </span>
                      </div>
                      <ul className="space-y-2 mb-6">
                        {plan.features.map((f) => (
                          <li
                            key={f}
                            className="flex items-center gap-2 text-sm text-slate-600"
                          >
                            <Check className="h-4 w-4 text-green-500 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Button
                        className="w-full"
                        onClick={() => handleUpgrade(plan.name)}
                        loading={upgradeLoading === plan.name}
                      >
                        <Crown className="h-4 w-4" />
                        Nang cap
                      </Button>
                    </CardContent>
                  </Card>
                ),
              )}
            </div>
          </div>
        )}

        {/* Subscription history */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Lich su thanh toan
              </h2>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-10 animate-pulse rounded-lg bg-slate-100"
                  />
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="flex items-center justify-center px-6 py-12">
                <p className="text-sm text-slate-400">
                  Chua co lich su thanh toan nao.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ngay</TableHead>
                    <TableHead>Goi</TableHead>
                    <TableHead>So tien</TableHead>
                    <TableHead>Trang thai</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-sm">
                        {formatDate(item.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPlanBadgeVariant(item.plan)}>
                          {item.plan.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {item.amount.toLocaleString("en-US")}d
                      </TableCell>
                      <TableCell>{getStatusBadge(item.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cancel confirmation dialog */}
      <CancelDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onSuccess={fetchSubscription}
      />
    </main>
  );
}
