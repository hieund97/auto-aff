"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/components/shared/auth-provider";
import { apiClient, ApiError } from "@/lib/api";
import type { AuthUser } from "@/lib/auth";

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiClient.post<LoginResponse>("/api/auth/login", {
        email,
        password,
      });

      // Decode user from the access token payload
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
          setError(body.message ?? "Email hoac mat khau khong chinh xac.");
        } catch {
          setError("Email hoac mat khau khong chinh xac.");
        }
      } else {
        setError("Khong the ket noi den server. Vui long thu lai.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-0 text-2xl font-bold">
            <span className="text-slate-900">Auto</span>
            <span className="text-blue-600">Aff</span>
          </Link>
          <p className="mt-2 text-sm text-slate-500">
            Dang nhap vao tai khoan cua ban
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="relative">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
                <Mail className="pointer-events-none absolute right-3 top-[38px] h-4 w-4 text-slate-400" />
              </div>

              {/* Password */}
              <div className="relative">
                <Input
                  label="Mat khau"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? "An mat khau" : "Hien mat khau"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Forgot password */}
              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Quen mat khau?
                </Link>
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
                Dang nhap
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Register link */}
        <p className="mt-6 text-center text-sm text-slate-500">
          Chua co tai khoan?{" "}
          <Link
            href="/register"
            className="font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            Dang ky
          </Link>
        </p>
      </div>
    </div>
  );
}
