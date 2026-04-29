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
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    try {
      await apiClient.delete("/api/auth/account");
      toast("Tai khoan da duoc xoa.", "success");
      logout();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the xoa tai khoan. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Xoa tai khoan</DialogTitle>
        <DialogDescription>
          Ban co chac chan muon xoa tai khoan? Hanh dong nay khong the hoan tac.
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
            Xoa tai khoan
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

  // Profile form state
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [profileLoading, setProfileLoading] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Export state
  const [exportLoading, setExportLoading] = useState(false);

  // Delete dialog
  const [deleteOpen, setDeleteOpen] = useState(false);

  /* ---------- Profile update ---------- */
  async function handleProfileSave() {
    setProfileLoading(true);
    try {
      await apiClient.patch("/api/auth/me", { name, email });
      toast("Thong tin ca nhan da duoc cap nhat!", "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the cap nhat thong tin. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setProfileLoading(false);
    }
  }

  /* ---------- Password change ---------- */
  async function handlePasswordChange() {
    if (newPassword !== confirmPassword) {
      toast("Mat khau moi khong khop.", "error");
      return;
    }
    if (newPassword.length < 8) {
      toast("Mat khau moi phai co it nhat 8 ky tu.", "error");
      return;
    }

    setPasswordLoading(true);
    try {
      await apiClient.post("/api/auth/change-password", {
        currentPassword,
        newPassword,
      });
      toast("Mat khau da duoc thay doi!", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the doi mat khau. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setPasswordLoading(false);
    }
  }

  /* ---------- Export data ---------- */
  async function handleExport() {
    setExportLoading(true);
    try {
      const data = await apiClient.get<{ url?: string }>("/api/auth/export");
      if (data.url) {
        window.open(data.url, "_blank");
      }
      toast("Du lieu dang duoc tai xuong.", "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the xuat du lieu. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setExportLoading(false);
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
        {/* Card: Thong tin ca nhan */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Thong tin ca nhan
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6">
              {/* Avatar placeholder */}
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
                  label="Ho ten"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyen Van A"
                />
                <Input
                  label="Email"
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
              Luu thay doi
            </Button>
          </CardFooter>
        </Card>

        {/* Card: Doi mat khau */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Doi mat khau
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="max-w-md space-y-4">
              <Input
                label="Mat khau hien tai"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="********"
              />
              <Input
                label="Mat khau moi"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="********"
                helperText="It nhat 8 ky tu"
              />
              <Input
                label="Xac nhan mat khau moi"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="********"
                error={
                  confirmPassword && confirmPassword !== newPassword
                    ? "Mat khau khong khop"
                    : undefined
                }
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              onClick={handlePasswordChange}
              loading={passwordLoading}
              disabled={
                !currentPassword || !newPassword || !confirmPassword
              }
            >
              Doi mat khau
            </Button>
          </CardFooter>
        </Card>

        {/* Card: Xuat du lieu */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Download className="h-5 w-5 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Xuat du lieu
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              Tai xuong ban sao du lieu cua ban bao gom links, analytics va cau
              hinh platform.
            </p>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              onClick={handleExport}
              loading={exportLoading}
            >
              <Download className="h-4 w-4" />
              Tai du lieu
            </Button>
          </CardFooter>
        </Card>

        {/* Card: Xoa tai khoan */}
        <Card className="border-red-200">
          <CardHeader className="border-red-200">
            <div className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              <h2 className="text-base font-semibold text-red-600">
                Xoa tai khoan
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600">
              Khi ban xoa tai khoan, tat ca du lieu se bi xoa vinh vien bao gom
              links, analytics va cau hinh. Hanh dong nay khong the hoan tac.
            </p>
          </CardContent>
          <CardFooter className="flex justify-end border-red-200">
            <Button
              className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Xoa tai khoan
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Delete confirmation dialog */}
      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </main>
  );
}
