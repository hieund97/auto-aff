import { X, Check, ArrowRight } from "lucide-react";

const beforeItems = [
  "Copy link thu cong tung san pham",
  "Khong biet link nao duoc click",
  "Quan ly tren nhieu tab, nhieu trang",
  "Bo sot hoa hong vi khong theo doi",
  "Mat hang gio de setup affiliate",
];

const afterItems = [
  "Dan link, tu dong chuyen doi 1 giay",
  "Theo doi click, CTR theo thoi gian thuc",
  "Mot dashboard cho tat ca nen tang",
  "Tu dong dong bo hoa hong chinh xac",
  "Setup trong 30 giay, bat dau ngay",
];

export function Comparison() {
  return (
    <section className="bg-white px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Truoc vs. Sau khi dung Auto-Aff
          </h2>
        </div>

        <div className="mt-16 grid items-stretch gap-8 md:grid-cols-[1fr_auto_1fr]">
          {/* Before */}
          <div className="rounded-xl border border-red-200 bg-red-50/50 p-8">
            <span className="inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
              Truoc
            </span>
            <ul className="mt-6 space-y-4">
              {beforeItems.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <X className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-400" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Arrow */}
          <div className="hidden items-center justify-center md:flex">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600">
              <ArrowRight className="h-5 w-5 text-white" />
            </div>
          </div>

          {/* After */}
          <div className="rounded-xl border border-green-200 bg-green-50/50 p-8">
            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              Sau
            </span>
            <ul className="mt-6 space-y-4">
              {afterItems.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
