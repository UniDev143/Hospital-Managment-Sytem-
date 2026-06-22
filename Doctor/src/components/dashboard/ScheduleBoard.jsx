const statusStyles = {
  'In Progress': 'bg-sky-100 text-sky-700',
  'Waiting Room': 'bg-amber-100 text-amber-700',
  Completed: 'bg-emerald-100 text-emerald-700',
}

export default function ScheduleBoard({ items }) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.28em] text-sky-600">Daily Schedule</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">Appointments for today</h2>
        </div>
        <button type="button" className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Filter
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="grid gap-4 rounded-[1.25rem] border border-slate-100 bg-slate-50 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-semibold text-white ${item.accent}`}>
              {item.patient
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
            </div>

            <div>
              <p className="text-base font-semibold text-slate-900">{item.patient}</p>
              <p className="mt-1 text-sm text-slate-500">{item.type}</p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-sm font-semibold text-slate-900">{item.time}</p>
              <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${statusStyles[item.status] || 'bg-slate-100 text-slate-600'}`}>
                {item.status}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}