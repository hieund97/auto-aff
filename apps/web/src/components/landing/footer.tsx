import Link from "next/link";

const columns = [
  {
    title: "San pham",
    links: [
      { label: "Tinh nang", href: "#features" },
      { label: "Bang gia", href: "/pricing" },
      { label: "API Docs", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Tai nguyen",
    links: [
      { label: "Blog", href: "#" },
      { label: "Huong dan", href: "#" },
      { label: "Ho tro", href: "#" },
      { label: "Trang thai he thong", href: "#" },
    ],
  },
  {
    title: "Phap ly",
    links: [
      { label: "Dieu khoan su dung", href: "#" },
      { label: "Chinh sach bao mat", href: "#" },
      { label: "Cookie Policy", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Link href="/" className="text-xl font-bold">
              <span className="text-slate-900">Auto</span>
              <span className="text-blue-600">Aff</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
              Nen tang chuyen doi va quan ly affiliate link hang dau Viet Nam.
              Tu dong hoa, phan tich va toi uu hoa thu nhap cua ban.
            </p>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-slate-900">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 transition-colors hover:text-slate-900"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-slate-200 pt-8">
          <p className="text-center text-sm text-slate-400">
            &copy; {new Date().getFullYear()} Auto-Aff. Tat ca quyen duoc bao luu.
          </p>
        </div>
      </div>
    </footer>
  );
}
