import { useState } from 'react'

const inputBase =
  'w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100'

export default function AuthForm({ mode, loading, onModeChange, onLogin, onSignup, errorMessage = '', infoMessage = '' }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    specialty: '',
    licenseNumber: '',
    qualifications: '',
    experienceYears: '',
    bio: '',
    password: '',
  })

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (mode === 'login') {
      await onLogin({ email: form.email.trim().toLowerCase(), password: form.password })
      return
    }

    await onSignup({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      specialty: form.specialty.trim(),
      licenseNumber: form.licenseNumber.trim(),
      qualifications: form.qualifications
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      experienceYears: Number(form.experienceYears || 0),
      bio: form.bio.trim(),
      password: form.password,
    })
  }

  return (
    <div className="w-full max-w-xl rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-8">
      <div className="flex rounded-2xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => onModeChange('login')}
          className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${mode === 'login' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => onModeChange('signup')}
          className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${mode === 'signup' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Signup
        </button>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-600">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {mode === 'login' ? 'Doctor login' : 'Doctor signup'}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {mode === 'login'
            ? 'Sign in to manage appointments, patients, and schedules.'
            : 'Create your doctor account to start managing your portal.'}
        </p>
        {errorMessage ? <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p> : null}
        {infoMessage ? <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-700">{infoMessage}</p> : null}
      </div>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        {mode === 'signup' ? (
          <>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
              <input className={inputBase} name="name" value={form.name} onChange={updateField} placeholder="Dr. Sarah Khan" required />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Specialty</label>
              <input className={inputBase} name="specialty" value={form.specialty} onChange={updateField} placeholder="Cardiology" required />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">License number</label>
              <input
                className={inputBase}
                name="licenseNumber"
                value={form.licenseNumber}
                onChange={updateField}
                placeholder="PMC-123456"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Qualifications</label>
              <input
                className={inputBase}
                name="qualifications"
                value={form.qualifications}
                onChange={updateField}
                placeholder="MBBS, FCPS"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Experience years</label>
              <input
                className={inputBase}
                name="experienceYears"
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={updateField}
                placeholder="5"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Bio</label>
              <textarea
                className={`${inputBase} min-h-24 resize-y`}
                name="bio"
                value={form.bio}
                onChange={updateField}
                placeholder="Short professional introduction"
              />
            </div>
          </>
        ) : null}

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
          <input
            className={inputBase}
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            placeholder="doctor@example.com"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
          <input
            className={inputBase}
            name="password"
            type="password"
            value={form.password}
            onChange={updateField}
            placeholder="••••••••"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex w-full items-center justify-center rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Login to portal' : 'Create doctor account'}
        </button>
      </form>
    </div>
  )
}