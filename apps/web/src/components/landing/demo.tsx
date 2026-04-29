"use client";

import { useState } from "react";
import { ArrowRight, Check, Copy, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Demo() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="demo" className="bg-[#fafafa] px-6 pb-20">
      <div className="mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {/* Top bar */}
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="h-3 w-3 rounded-full bg-red-400" />
            <div className="h-3 w-3 rounded-full bg-amber-400" />
            <div className="h-3 w-3 rounded-full bg-green-400" />
            <span className="ml-2 text-xs text-slate-400">Auto-Aff Converter</span>
          </div>

          <div className="p-6 md:p-8">
            {/* Input */}
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Link goc
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="truncate text-sm text-slate-500">
                  https://shopee.vn/product/shop123/item456789
                </span>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex justify-center py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
                <ArrowRight className="h-5 w-5 text-blue-600" />
              </div>
            </div>

            {/* Output */}
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Affiliate link
              </label>
              <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3">
                <span className="truncate text-sm font-medium text-green-700">
                  https://autoaff.vn/s/aB3xK9
                </span>
                <button
                  onClick={handleCopy}
                  className="ml-3 flex-shrink-0 rounded-md p-1.5 text-green-600 transition-colors hover:bg-green-100"
                  aria-label="Copy link"
                >
                  {copied ? (
                    <CheckCheck className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Meta indicators */}
            <div className="mt-6 flex flex-wrap gap-3">
              {[
                "Affiliate ID da gan",
                "Link rut gon",
                "Click tracking bat",
              ].map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                >
                  <Check className="h-3.5 w-3.5 text-green-600" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
