"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Key,
  Copy,
  Plus,
  Trash2,
  AlertTriangle,
  Check,
  ExternalLink,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { apiClient, ApiError } from "@/lib/api";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ApiKey {
  id: string;
  name: string;
  key: string; // masked: first 8 chars + "..."
  createdAt: string;
  lastUsedAt: string | null;
  requestsToday: number;
  status: "active" | "revoked";
}

interface CreateApiKeyResponse {
  id: string;
  name: string;
  key: string; // plaintext, shown only once
}

/* ------------------------------------------------------------------ */
/*  Plan limits                                                        */
/* ------------------------------------------------------------------ */

const PLAN_LIMITS: Record<string, { label: string; limit: string }> = {
  free: { label: "Free", limit: "Khong co quyen truy cap API" },
  pro: { label: "Pro", limit: "1,000 requests/ngay" },
  business: { label: "Business", limit: "10,000 requests/ngay" },
};

/* ------------------------------------------------------------------ */
/*  Create API Key Dialog                                              */
/* ------------------------------------------------------------------ */

function CreateKeyDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleClose() {
    if (createdKey) {
      onSuccess();
    }
    setName("");
    setCreatedKey(null);
    setCopied(false);
    onOpenChange(false);
  }

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const data = await apiClient.post<CreateApiKeyResponse>("/api/api-keys", {
        name: trimmed,
      });
      setCreatedKey(data.key);
      toast("API key da duoc tao thanh cong!", "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the tao API key. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey);
      setCopied(true);
      toast("Da copy!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Khong the copy key", "error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogTitle>Tao API Key</DialogTitle>
        <DialogDescription>
          Dat ten cho API key de de quan ly.
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {!createdKey ? (
            <>
              <Input
                label="Ten API Key"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Website, Blog Integration..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                }}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Huy
                </Button>
                <Button
                  onClick={handleCreate}
                  loading={loading}
                  disabled={!name.trim()}
                >
                  Tao
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              {/* Show plaintext key */}
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <p className="text-sm font-medium text-amber-800">
                    Luu lai key nay — se khong hien thi lai
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 overflow-auto rounded-md bg-slate-900 px-3 py-2 text-sm text-green-400 font-mono">
                    {createdKey}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-700 hover:bg-amber-50 transition-colors shrink-0"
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
/*  Revoke Confirmation Dialog                                         */
/* ------------------------------------------------------------------ */

function RevokeDialog({
  open,
  onOpenChange,
  keyName,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  keyName: string;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Thu hoi API Key</DialogTitle>
        <DialogDescription>
          Ban co chac chan muon thu hoi key &quot;{keyName}&quot;? Key se ngung
          hoat dong ngay lap tuc va khong the phuc hoi.
        </DialogDescription>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Huy
          </Button>
          <Button
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
            onClick={onConfirm}
          >
            Thu hoi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty State                                                        */
/* ------------------------------------------------------------------ */

function EmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
        <Key className="h-8 w-8 text-blue-500" />
      </div>
      <h3 className="mb-1 text-lg font-semibold text-slate-900">
        Chua co API key nao
      </h3>
      <p className="mb-6 text-sm text-slate-500">
        Tao API key de tich hop voi website hoac ung dung cua ban.
      </p>
      <Button onClick={onCreateClick}>
        <Plus className="h-4 w-4" />
        Tao API Key
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function ApiKeysPage() {
  const { toast } = useToast();

  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<ApiKey | null>(null);

  const fetchKeys = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<ApiKey[]>("/api/api-keys");
      setKeys(data);
    } catch {
      toast("Khong the tai danh sach API keys", "error");
      setKeys([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  async function handleRevoke() {
    if (!revokeTarget) return;
    try {
      await apiClient.delete(`/api/api-keys/${revokeTarget.id}`);
      setKeys((prev) =>
        prev.map((k) =>
          k.id === revokeTarget.id ? { ...k, status: "revoked" as const } : k,
        ),
      );
      toast("API key da duoc thu hoi.", "success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Loi: ${err.body}`
          : "Khong the thu hoi API key. Vui long thu lai.";
      toast(message, "error");
    } finally {
      setRevokeTarget(null);
    }
  }

  function formatDate(dateStr: string | null): string {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">API Keys</h1>
          <p className="mt-1 text-sm text-slate-500">
            Quan ly API keys de tich hop voi ung dung cua ban.
          </p>
        </div>
        <a
          href="/docs/api"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          API Docs
        </a>
      </div>

      {/* Usage Info Card */}
      <Card className="mb-6">
        <CardContent className="flex items-center gap-3 py-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
          <div className="text-sm text-slate-700">
            <span className="font-medium">API Usage: </span>
            {Object.entries(PLAN_LIMITS).map(([plan, info], idx) => (
              <span key={plan}>
                {idx > 0 && " · "}
                <span className="font-medium">{info.label}:</span> {info.limit}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create button */}
      <div className="mb-6 flex justify-end">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Tao API Key
        </Button>
      </div>

      {/* Keys list */}
      {loading ? (
        <Card className="overflow-hidden">
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-32" />
                <div className="flex-1" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        </Card>
      ) : keys.length === 0 ? (
        <EmptyState onCreateClick={() => setCreateOpen(true)} />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ten</TableHead>
                <TableHead>Key</TableHead>
                <TableHead>Ngay tao</TableHead>
                <TableHead>Lan dung cuoi</TableHead>
                <TableHead className="text-right">Requests hom nay</TableHead>
                <TableHead>Trang thai</TableHead>
                <TableHead className="text-right">Hanh dong</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map((apiKey) => (
                <TableRow key={apiKey.id}>
                  <TableCell className="font-medium">{apiKey.name}</TableCell>
                  <TableCell>
                    <code className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-700">
                      {apiKey.key}
                    </code>
                  </TableCell>
                  <TableCell className="text-slate-500">
                    {formatDate(apiKey.createdAt)}
                  </TableCell>
                  <TableCell className="text-slate-500">
                    {formatDate(apiKey.lastUsedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    {apiKey.requestsToday.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        apiKey.status === "active" ? "success" : "error"
                      }
                    >
                      {apiKey.status === "active" ? "Active" : "Revoked"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {apiKey.status === "active" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setRevokeTarget(apiKey)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Thu hoi
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Dialogs */}
      <CreateKeyDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={fetchKeys}
      />
      <RevokeDialog
        open={revokeTarget !== null}
        onOpenChange={(v) => {
          if (!v) setRevokeTarget(null);
        }}
        keyName={revokeTarget?.name ?? ""}
        onConfirm={handleRevoke}
      />
    </main>
  );
}
