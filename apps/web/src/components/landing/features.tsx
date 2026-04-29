import { cn } from "@/lib/utils";

/* ---------- Mini dashboard mockup for Analytics ---------- */
function AnalyticsMockup() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3">
        <span className="text-xs font-medium text-slate-400">Dashboard</span>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Clicks", value: "12,847" },
            { label: "CTR", value: "4.2%" },
            { label: "Revenue", value: "8.5M" },
          ].map((s) => (
            <div key={s.label} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-400">{s.label}</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{s.value}</p>
            </div>
          ))}
        </div>
        {/* Mini bar chart */}
        <div className="mt-4 flex items-end gap-1.5" style={{ height: 60 }}>
          {[40, 65, 45, 80, 55, 70, 90, 60, 75, 85, 50, 95].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-blue-500 opacity-70"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Code block mockup for API ---------- */
function ApiMockup() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 font-mono text-sm shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2">
        <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
        <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
        <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
        <code>
          <span className="text-blue-400">const</span>{" "}
          <span className="text-green-400">res</span>{" "}
          <span className="text-slate-400">=</span>{" "}
          <span className="text-blue-400">await</span>{" "}
          <span className="text-amber-300">fetch</span>
          <span className="text-slate-400">(</span>
          {"\n"}
          {"  "}
          <span className="text-green-300">{`"https://api.autoaff.vn/links"`}</span>
          <span className="text-slate-400">,</span>
          {"\n"}
          {"  "}
          <span className="text-slate-400">{"{"}</span>
          {"\n"}
          {"    "}
          <span className="text-slate-300">method</span>
          <span className="text-slate-400">:</span>{" "}
          <span className="text-green-300">{`"POST"`}</span>
          <span className="text-slate-400">,</span>
          {"\n"}
          {"    "}
          <span className="text-slate-300">headers</span>
          <span className="text-slate-400">: {"{"}</span>
          {"\n"}
          {"      "}
          <span className="text-green-300">{`"Authorization"`}</span>
          <span className="text-slate-400">:</span>{" "}
          <span className="text-green-300">{`"Bearer sk_..."`}</span>
          {"\n"}
          {"    "}
          <span className="text-slate-400">{"}"}</span>
          <span className="text-slate-400">,</span>
          {"\n"}
          {"    "}
          <span className="text-slate-300">body</span>
          <span className="text-slate-400">:</span>{" "}
          <span className="text-amber-300">JSON</span>
          <span className="text-slate-400">.</span>
          <span className="text-amber-300">stringify</span>
          <span className="text-slate-400">({"{"}</span>
          {"\n"}
          {"      "}
          <span className="text-slate-300">url</span>
          <span className="text-slate-400">:</span>{" "}
          <span className="text-green-300">{`"https://shopee.vn/..."`}</span>
          {"\n"}
          {"    "}
          <span className="text-slate-400">{"}"})</span>
          {"\n"}
          {"  "}
          <span className="text-slate-400">{"}"}</span>
          {"\n"}
          <span className="text-slate-400">);</span>
        </code>
      </pre>
    </div>
  );
}

/* ---------- Commission list mockup ---------- */
function CommissionMockup() {
  const items = [
    { product: "Ao thun unisex", amount: "45,000d", status: "Approved", statusColor: "bg-green-50 text-green-700" },
    { product: "Tai nghe Bluetooth", amount: "120,000d", status: "Pending", statusColor: "bg-amber-50 text-amber-700" },
    { product: "Kem chong nang", amount: "32,000d", status: "Paid", statusColor: "bg-blue-50 text-blue-700" },
    { product: "Giay the thao", amount: "85,000d", status: "Approved", statusColor: "bg-green-50 text-green-700" },
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3">
        <span className="text-xs font-medium text-slate-400">Hoa hong gan day</span>
      </div>
      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <div key={item.product} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-900">{item.product}</p>
              <p className="text-xs text-slate-400">{item.amount}</p>
            </div>
            <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", item.statusColor)}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Multi-platform mockup ---------- */
function PlatformMockup() {
  const platforms = [
    { name: "Shopee", links: "2,340", clicks: "45K", color: "border-orange-200 bg-orange-50" },
    { name: "TikTok Shop", links: "1,120", clicks: "32K", color: "border-slate-200 bg-slate-50" },
    { name: "Lazada", links: "890", clicks: "18K", color: "border-blue-200 bg-blue-50" },
  ];
  return (
    <div className="space-y-3">
      {platforms.map((p) => (
        <div key={p.name} className={cn("rounded-xl border p-4", p.color)}>
          <p className="text-sm font-semibold text-slate-900">{p.name}</p>
          <div className="mt-2 flex gap-6">
            <div>
              <p className="text-xs text-slate-400">Links</p>
              <p className="text-sm font-bold text-slate-900">{p.links}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Clicks</p>
              <p className="text-sm font-bold text-slate-900">{p.clicks}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Feature rows ---------- */
const features = [
  {
    label: "Phan tich",
    title: "Dashboard phan tich chi tiet",
    description:
      "Theo doi clicks, CTR, doanh thu va conversion rate theo thoi gian thuc. Biet chinh xac link nao mang lai thu nhap cao nhat.",
    visual: <AnalyticsMockup />,
  },
  {
    label: "API",
    title: "API manh me, de tich hop",
    description:
      "RESTful API voi day du tai lieu. Tao link, lay bao cao va quan ly tai khoan bang code. Ho tro webhook cho su kien thoi gian thuc.",
    visual: <ApiMockup />,
  },
  {
    label: "Hoa hong",
    title: "Theo doi hoa hong tu dong",
    description:
      "Tu dong dong bo trang thai hoa hong tu cac nen tang. Biet chinh xac bao nhieu da duoc duyet, dang cho va da thanh toan.",
    visual: <CommissionMockup />,
  },
  {
    label: "Da nen tang",
    title: "Ho tro nhieu nen tang cung luc",
    description:
      "Ket noi Shopee, TikTok Shop va Lazada trong mot tai khoan. Quan ly tat ca link va bao cao tai mot noi duy nhat.",
    visual: <PlatformMockup />,
  },
];

export function Features() {
  return (
    <section id="features" className="bg-[#fafafa] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Tinh nang
          </p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
            Moi thu ban can de kiem tien tu Affiliate
          </h2>
        </div>

        {/* Feature rows */}
        <div className="mt-20 space-y-24">
          {features.map((feature, i) => (
            <div
              key={feature.label}
              className={cn(
                "grid items-center gap-12 md:grid-cols-2",
                i % 2 === 1 && "md:[&>*:first-child]:order-2",
              )}
            >
              {/* Text */}
              <div>
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                  {feature.label}
                </span>
                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-3 leading-relaxed text-slate-500">
                  {feature.description}
                </p>
              </div>
              {/* Visual */}
              <div>{feature.visual}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
