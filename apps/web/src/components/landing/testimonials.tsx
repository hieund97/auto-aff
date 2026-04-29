import { Star } from "lucide-react";

const testimonials = [
  {
    quote:
      "Tu khi dung Auto-Aff, thu nhap affiliate cua minh tang 3 lan. Dashboard de dung va API rat manh.",
    name: "Minh Tuan",
    role: "Content Creator",
    initials: "MT",
  },
  {
    quote:
      "Truoc phai copy link thu cong, bay gio chi can dan vao la xong. Tiet kiem hang gio moi ngay.",
    name: "Thu Hang",
    role: "Affiliate Publisher",
    initials: "TH",
  },
  {
    quote:
      "Ho tro nhieu nen tang cung luc la diem manh nhat. Quan ly Shopee, TikTok Shop va Lazada tai mot cho.",
    name: "Duc Anh",
    role: "E-commerce Blogger",
    initials: "DA",
  },
];

export function Testimonials() {
  return (
    <section className="bg-[#fafafa] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Publisher noi gi ve Auto-Aff
          </h2>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-slate-200 bg-white p-8"
            >
              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="mt-4 leading-relaxed text-slate-600">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Author */}
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
