import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="bg-[#fafafa] px-6 py-20">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 px-8 py-16 text-center md:px-16">
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            San sang kiem tien tu Affiliate?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
            Tham gia cung hang ngan publisher dang su dung Auto-Aff de tang thu nhap
            affiliate moi ngay.
          </p>
          <div className="mt-10">
            <Link href="/register">
              <Button
                variant="primary"
                size="lg"
                className="gap-2 bg-blue-600 hover:bg-blue-500"
              >
                Bat dau mien phi
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-400">
            Mien phi 100 link/thang · Setup trong 30 giay
          </p>
        </div>
      </div>
    </section>
  );
}
