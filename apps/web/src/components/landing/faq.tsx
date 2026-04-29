"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "Auto-Aff co mien phi khong?",
    answer:
      "Co! Goi Free cho phep ban tao toi 100 link moi thang, theo doi clicks va su dung 1 nen tang. Khong can nhap the tin dung.",
  },
  {
    question: "Ho tro nhung nen tang nao?",
    answer:
      "Hien tai Auto-Aff ho tro Shopee, TikTok Shop va Lazada. Chung toi dang lam viec de them nhieu nen tang khac trong tuong lai.",
  },
  {
    question: "Lam sao de bat dau?",
    answer:
      "Chi can dang ky tai khoan, ket noi Affiliate ID cua ban voi nen tang mong muon va bat dau dan link. He thong se tu dong chuyen doi va theo doi.",
  },
  {
    question: "Du lieu cua toi co an toan khong?",
    answer:
      "Chung toi su dung ma hoa AES-256 cho du lieu nhay cam, SSL/TLS cho moi ket noi va tuan thu cac tieu chuan bao mat quoc te.",
  },
  {
    question: "Toi co the huy goi bat cu luc nao khong?",
    answer:
      "Co, ban co the huy hoac thay doi goi bat cu luc nao. Khi huy, tai khoan se chuyen ve goi Free va van giu du lieu cua ban.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="bg-[#fafafa] px-6 py-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Cau hoi thuong gap
          </h2>
        </div>

        <div className="mt-12 space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="flex w-full items-center justify-between px-6 py-4 text-left"
              >
                <span className="text-sm font-semibold text-slate-900">
                  {faq.question}
                </span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 flex-shrink-0 text-slate-400 transition-transform",
                    openIndex === i && "rotate-180",
                  )}
                />
              </button>
              {openIndex === i && (
                <div className="border-t border-slate-100 px-6 py-4">
                  <p className="text-sm leading-relaxed text-slate-500">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
