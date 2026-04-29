const stats = [
  { value: "50K+", label: "Links da tao" },
  { value: "2M+", label: "Clicks tracked" },
  { value: "1,200+", label: "Publishers" },
  { value: "99.9%", label: "Uptime" },
];

export function Stats() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 border-slate-200 text-center md:border-l md:first:border-l-0"
            >
              <span className="text-3xl font-bold text-slate-900 md:text-4xl">
                {stat.value}
              </span>
              <span className="text-sm text-slate-500">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
