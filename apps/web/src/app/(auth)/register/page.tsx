"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/components/shared/auth-provider";
import { apiClient, ApiError } from "@/lib/api";
import { useTranslation } from "@/lib/i18n/i18n-provider";
import type { AuthUser } from "@/lib/auth";

interface RegisterResponse {
  accessToken: string;
  refreshToken: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useTranslation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(t("auth.passwordMin"));
      return;
    }

    setLoading(true);

    try {
      const data = await apiClient.post<RegisterResponse>(
        "/api/auth/register",
        { name, email, password },
      );

      // Auto-login after registration — decode user from token
      const payload = JSON.parse(atob(data.accessToken.split(".")[1]));
      const user: AuthUser = {
        id: payload.sub ?? payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };
      login(data.accessToken, data.refreshToken, user);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        try {
          const body = JSON.parse(err.body);
          setError(body.message ?? t("auth.registerError"));
        } catch {
          setError(t("auth.registerError"));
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
            {t("auth.registerTitle")}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div className="relative">
                <Input
                  label={t("auth.name")}
                  type="text"
                  placeholder="Nguyen Van A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
                <User className="pointer-events-none absolute right-3 top-[38px] h-4 w-4 text-text-faint" />
              </div>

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

              {/* Password */}
              <div className="relative">
                <Input
                  label={t("auth.password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="It nhat 8 ky tu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[38px] text-text-faint hover:text-text-muted transition-colors"
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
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
                {t("auth.createAccount")}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Login link */}
        <p className="mt-6 text-center text-sm text-text-muted">
          {t("auth.hasAccount")}{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:text-primary-hover transition-colors"
          >
            {t("auth.login")}
          </Link>
        </p>
      </div>
    </div>
  );
}
