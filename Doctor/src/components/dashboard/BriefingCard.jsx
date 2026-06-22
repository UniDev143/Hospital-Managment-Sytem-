export default function BriefingCard({ appointmentsToday = 0, newPatients = 0 }) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-white px-3 py-3 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-600">Today&apos;s briefing</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            You have <span className="font-semibold text-slate-900">{appointmentsToday} appointments</span> today, and <span className="font-semibold text-slate-900">{newPatients} new patients</span>.
          </p>
        </div>
        
      </div>
    </section>
  )
}