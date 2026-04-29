import { Link, Zap, DollarSign } from "lucide-react";

const steps = [
  {
    icon: Link,
    step: "01",
    title: "Dan link san pham",
    description:
      "Copy link san pham tu Shopee, TikTok Shop hoac Lazada va dan vao he thong.",
  },
  {
    icon: Zap,
    step: "02",
    title: "Tu dong chuyen doi",
    description:
      "He thong tu dong gan Affiliate ID, rut gon link va bat dau theo doi click.",
  },
  {
    icon: DollarSign,
    step: "03",
    title: "Nhan hoa hong",
    description:
      "Chia se link, theo doi bao cao va nhan hoa hong tu moi giao dich thanh cong.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-[#fafafa] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Cach hoat dong
          </p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            3 buoc don gian
          </h2>
          <p className="mt-4 text-lg text-slate-500">
            Tu link goc den thu nhap affiliate chi trong vai giay
          </p>
        </div>

        {/* Steps */}
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group rounded-xl border border-slate-200 bg-white p-8 transition-all hover:border-blue-200 hover:shadow-md"
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-sm font-bold text-slate-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
