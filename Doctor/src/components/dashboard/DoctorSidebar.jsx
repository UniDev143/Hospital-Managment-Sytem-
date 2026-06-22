import { NavLink } from 'react-router-dom'

export default function DoctorSidebar({ items, onLogout }) {
  return (
    <aside className="flex h-full flex-col border-r border-slate-200 bg-white px-2 py-2 shadow-[inset_-1px_0_0_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-sm font-bold text-white shadow-lg shadow-sky-500/25">
          VC
        </div>
        <div>
          <p className="text-lg font-semibold tracking-tight text-slate-900">VitalCore</p>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-slate-400">Doctor portal</p>
        </div>
      </div>

      <nav className="mt-10 space-y-2">
        {items.map((item) => (
          <NavLink
            key={item.label}
            to={item.path || '/'}
            className={({ isActive }) =>
              `flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${isActive ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`
            }
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-xs font-semibold shadow-sm ring-1 ring-slate-200">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-2 border-t border-slate-200 pt-5">
        <button
          type="button"
          className="w-full rounded-2xl bg-rose-600 px-4 py-3 text-left text-sm font-semibold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700"
        >
          Emergency Alert
        </button>
        <button type="button" className="w-full rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900">
          Support
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}