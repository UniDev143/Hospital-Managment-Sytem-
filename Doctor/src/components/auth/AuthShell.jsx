export default function AuthShell({ title, subtitle, children, highlights }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] gap-8 rounded-4xl border border-slate-200 bg-white p-4 shadow-[0_30px_80px_rgba(15,23,42,0.08)] lg:grid-cols-[1.05fr_0.95fr] lg:p-6">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-linear-to-br from-sky-700 via-sky-900 to-slate-950 p-8 text-white lg:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.28),transparent_30%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-sky-200">Doctor Portal</p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-sky-100 sm:text-base">
              {subtitle}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {highlights.map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <p className="text-sm leading-6 text-sky-50">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-2 sm:p-4 lg:p-6">
        {children}
      </section>
    </div>
  )
}