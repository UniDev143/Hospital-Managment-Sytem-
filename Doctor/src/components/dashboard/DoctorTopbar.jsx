import { Link } from 'react-router-dom'

export default function DoctorTopbar({ doctor, onLogout }) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-6 py-5 lg:px-1">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium uppercase tracking-[0.32em] text-sky-600">Today&apos;s briefing</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            Good morning, {doctor?.name || 'Doctor'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">{doctor?.specialty || 'Specialty'} • Manage your clinic workflow from one place.</p>
        </div>

        <label className="flex w-full max-w-xl items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 shadow-sm">
          <span className="text-slate-400">⌕</span>
          <input
            type="search"
            placeholder="Search patients, records, or labs..."
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </label>

          <div className="flex items-center gap-3">
          
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-sky-200 hover:text-sky-700">
            🔔
          </button>
          <button type="button" className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2 transition hover:border-sky-200">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-600 text-sm font-semibold text-white">
              {doctor?.initials || 'D'}
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}