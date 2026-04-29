import { Shield, Activity, FileText, Headphones } from "lucide-react";

const items = [
  { icon: Shield, title: "Bao mat AES-256", description: "Du lieu duoc ma hoa end-to-end" },
  { icon: Activity, title: "99.9% Uptime", description: "He thong on dinh, luon san sang" },
  { icon: FileText, title: "API Docs day du", description: "Tai lieu chi tiet, de tich hop" },
  { icon: Headphones, title: "Ho tro nhanh", description: "Phan hoi trong vong 24 gio" },
];

export function Trust() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
