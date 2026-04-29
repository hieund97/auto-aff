"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { apiClient, ApiError } from "@/lib/api";
import { useTranslation } from "@/lib/i18n/i18n-provider";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await apiClient.post("/api/auth/forgot-password", { email });
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError) {
        try {
          const body = JSON.parse(err.body);
          setError(body.message ?? t("auth.networkError"));
        } catch {
          setError(t("auth.networkError"));
        }
      } else {
        setError(t("auth.networkError"));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-0 text-2xl font-bold">
            <span className="text-text">Auto</span>
            <span className="text-blue-600">Aff</span>
          </Link>
          <p className="mt-2 text-sm text-text-muted">
            {t("auth.forgotPasswordTitle")}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            {sent ? (
              /* Success state */
              <div className="flex flex-col items-center py-4 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
                <h2 className="text-lg font-semibold text-text">
                  {t("auth.resetEmailSent")}
                </h2>
                <p className="mt-2 text-sm text-text-muted">
                  {t("auth.resetEmailSentDesc")}
                </p>
                <Link
                  href="/login"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("auth.backToLogin")}
                </Link>
              </div>
            ) : (
              /* Form */
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-text-muted">
                  {t("auth.forgotPasswordDesc")}
                </p>

                {/* Email */}
                <div className="relative">
                  <Input
                    label={t("auth.email")}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                  <Mail className="pointer-events-none absolute right-3 top-[38px] h-4 w-4 text-text-faint" />
                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  loading={loading}
                  className="w-full"
                  size="lg"
                >
                  {t("auth.sendResetLink")}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Back to login */}
        {!sent && (
          <p className="mt-6 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-text-muted hover:text-text transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("auth.backToLogin")}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
