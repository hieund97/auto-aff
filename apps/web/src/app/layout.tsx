import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/components/shared/auth-provider";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Auto-Aff — Affiliate Link Converter",
  description:
    "Automatically convert product links into affiliate links. Track clicks, manage commissions, and grow your affiliate revenue.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full bg-[#fafafa] text-[#0f172a]">
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
