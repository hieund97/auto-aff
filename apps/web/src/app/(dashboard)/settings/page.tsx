"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Lock,
  Download,
  Trash2,
  Settings,
  Monitor,
  CreditCard,
} from "lucide-react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/components/shared/auth-provider";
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
/*  Delete account confirmation dialog                                 */
/* ------------------------------------------------------------------ */

function DeleteAccountDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { toast } = useToast();
  const { logout } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    try {
      await apiClient.delete("/api/auth/account");
      toast(t("settings.general.deleteAccount"), "success");
      logout();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${t("common.error")}: ${err.body}`
          : t("common.error");
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{t("settings.general.deleteAccount")}</DialogTitle>
        <DialogDescription>
          {t("settings.general.deleteConfirm")} {t("settings.general.deleteIrreversible")}
        </DialogDescription>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
            onClick={handleDelete}
            loading={loading}
          >
            {t("settings.general.deleteAccount")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [profileLoading, setProfileLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [exportLoading, setExportLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function handleProfileSave() {
    setProfileLoading(true);
    try {
      await apiClient.patch("/api/auth/me", { name, email });
      toast(t("common.save"), "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${t("common.error")}: ${err.body}`
          : t("common.error");
      toast(message, "error");
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordChange() {
    if (newPassword !== confirmPassword) {
      toast(t("settings.general.passwordMismatch"), "error");
      return;
    }
    if (newPassword.length < 8) {
      toast(t("settings.general.passwordMinLength"), "error");
      return;
    }

    setPasswordLoading(true);
    try {
      await apiClient.post("/api/auth/change-password", {
        currentPassword,
        newPassword,
      });
      toast(t("settings.general.changePassword"), "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${t("common.error")}: ${err.body}`
          : t("common.error");
      toast(message, "error");
    } finally {
      setPasswordLoading(false);
    }
  }

  async function handleExport() {
    setExportLoading(true);
    try {
      const data = await apiClient.get<{ url?: string }>("/api/auth/export");
      if (data.url) {
        window.open(data.url, "_blank");
      }
      toast(t("settings.general.downloadData"), "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `${t("common.error")}: ${err.body}`
          : t("common.error");
      toast(message, "error");
    } finally {
      setExportLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {t("settings.subtitle")}
        </p>
      </div>

      <SettingsNav />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-text" />
              <h2 className="text-base font-semibold text-text">
                {t("settings.general.profileTitle")}
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                {user?.name
                  ? user.name
                      .split(" ")
                      .map((s) => s[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                  : "U"}
              </div>
              <div className="flex-1 space-y-4">
                <Input
                  label={t("settings.general.fullName")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyen Van A"
                />
                <Input
                  label={t("auth.email")}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              onClick={handleProfileSave}
              loading={profileLoading}
              disabled={!name.trim() || !email.trim()}
            >
              {t("common.save")}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-text" />
              <h2 className="text-base font-semibold text-text">
                {t("settings.general.changePassword")}
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="max-w-md space-y-4">
              <Input
                label={t("settings.general.currentPassword")}
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="********"
              />
              <Input
                label={t("settings.general.newPassword")}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="********"
              />
              <Input
                label={t("settings.general.confirmPassword")}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="********"
                error={
                  confirmPassword && confirmPassword !== newPassword
                    ? t("settings.general.passwordMismatch")
                    : undefined
                }
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              onClick={handlePasswordChange}
              loading={passwordLoading}
              disabled={!currentPassword || !newPassword || !confirmPassword}
            >
              {t("settings.general.changePassword")}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Download className="h-5 w-5 text-text" />
              <h2 className="text-base font-semibold text-text">
                {t("settings.general.exportData")}
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-text-muted">
              {t("settings.general.exportDesc")}
            </p>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              onClick={handleExport}
              loading={exportLoading}
            >
              <Download className="h-4 w-4" />
              {t("settings.general.downloadData")}
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-red-200">
          <CardHeader className="border-red-200">
            <div className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              <h2 className="text-base font-semibold text-red-600">
                {t("settings.general.deleteAccount")}
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600">
              {t("settings.general.deleteWarning")}
            </p>
          </CardContent>
          <CardFooter className="flex justify-end border-red-200">
            <Button
              className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              {t("settings.general.deleteAccount")}
            </Button>
          </CardFooter>
        </Card>
      </div>

      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </main>
  );
}
