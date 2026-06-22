export default function StatsGrid({ items }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <article
          key={item.label}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.04)]"
        >
          <p className="text-sm font-medium text-slate-500">{item.label}</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-4xl font-semibold tracking-tight text-slate-900">{item.value}</p>
            
          </div>
        </article>
      ))}
    </section>
  )
}