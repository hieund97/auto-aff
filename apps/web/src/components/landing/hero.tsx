import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#fafafa] px-6 pb-20 pt-24 md:pb-32 md:pt-36">
      {/* Subtle grid background */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f01a_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f01a_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative mx-auto max-w-4xl text-center">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm text-slate-600 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Ho tro Shopee, TikTok Shop, Lazada
        </div>

        {/* Heading */}
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl md:leading-tight">
          <span className="bg-gradient-to-b from-slate-900 to-blue-800 bg-clip-text text-transparent">
            Chuyen doi link thanh tien
          </span>
          <br />
          <span className="bg-gradient-to-b from-slate-900 to-blue-800 bg-clip-text text-transparent">
            tu dong voi Affiliate
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500 md:text-xl">
          Dan link san pham, tu dong gan Affiliate ID, rut gon va theo doi click.
          Toi uu hoa thu nhap affiliate cua ban tren moi nen tang.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button variant="primary" size="lg" className="gap-2">
              Bat dau mien phi
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="#demo">
            <Button variant="outline" size="lg">
              Xem demo
            </Button>
          </Link>
        </div>

        {/* Trust note */}
        <p className="mt-6 text-sm text-slate-400">
          Mien phi 100 link/thang · Khong can the tin dung · Setup trong 30 giay
        </p>
      </div>
    </section>
  );
}
