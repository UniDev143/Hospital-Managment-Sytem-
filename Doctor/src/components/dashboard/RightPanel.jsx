export function ClinicalToolsPanel({ items }) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
      <p className="text-sm font-medium uppercase tracking-[0.28em] text-sky-600">Clinical Tools</p>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <button
            key={item.title}
            type="button"
            className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-sky-200 hover:bg-sky-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">+</span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
              <span className="block text-xs text-slate-500">{item.description}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function DistributionPanel({ items }) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
      <p className="text-sm font-medium uppercase tracking-[0.28em] text-sky-600">Patient Distribution</p>
      <div className="mt-5 flex items-center gap-5">
        <div className="flex h-32 w-32 items-center justify-center rounded-full border-[10px] border-slate-200 border-t-sky-600 text-center">
          <div>
            <p className="text-3xl font-semibold text-slate-900">85%</p>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Capacity</p>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span className="text-slate-500">{item.label}</span>
              <span className="font-semibold text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function UpdatesPanel({ items }) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
      <p className="text-sm font-medium uppercase tracking-[0.28em] text-sky-600">Recent Updates</p>
      <div className="mt-4 space-y-3 text-sm text-slate-600">
        {items.map((item) => (
          <div key={item.text} className="rounded-2xl bg-slate-50 px-4 py-3">
            {item.text}
          </div>
        ))}
      </div>
    </section>
  )
}