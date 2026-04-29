const logos = ["SHOPEE", "TIKTOK SHOP", "LAZADA", "ACCESSTRADE", "MASOFFER"];

export function Logos() {
  return (
    <section className="bg-[#fafafa] px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <p className="text-sm font-medium text-slate-400">
          Duoc tin tuong boi hang ngan publisher tai Viet Nam
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {logos.map((name) => (
            <span
              key={name}
              className="text-lg font-bold tracking-wider text-slate-900 opacity-50"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
