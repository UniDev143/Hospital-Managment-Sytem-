import { useMemo, useState } from 'react'
import AppShell from '../components/layout/AppShell.jsx'
import DoctorSidebar from '../components/dashboard/DoctorSidebar.jsx'
import DoctorTopbar from '../components/dashboard/DoctorTopbar.jsx'
import { useDoctorApp } from '../context/DoctorAppContext.jsx'
import apiClient from '../lib/apiClient.js'

const dayOptions = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const emptySchedule = () => ({
  enabled: false,
  startTime: '09:00',
  endTime: '13:00',
  maxPatients: '10',
})

export default function DoctorCreateGigPage() {
  const { doctor, sidebarItems, logout } = useDoctorApp()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [form, setForm] = useState({
    title: '',
    specialization: doctor?.specialty || '',
    description: '',
    slotDurationMinutes: '20',
    consultationFee: '',
    roomNumber: '',
    status: 'active',
    schedulesByDay: dayOptions.reduce((acc, day) => {
      acc[day] = emptySchedule()
      return acc
    }, {}),
  })

  const selectedDays = useMemo(
    () => dayOptions.filter((day) => form.schedulesByDay[day]?.enabled),
    [form.schedulesByDay]
  )

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
  }

  const updateDaySchedule = (day, key, value) => {
    setForm((current) => ({
      ...current,
      schedulesByDay: {
        ...current.schedulesByDay,
        [day]: {
          ...current.schedulesByDay[day],
          [key]: value,
        },
      },
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const schedules = selectedDays.map((day) => ({
      day,
      startTime: form.schedulesByDay[day].startTime,
      endTime: form.schedulesByDay[day].endTime,
      maxPatients: Number(form.schedulesByDay[day].maxPatients),
    }))

    if (schedules.length === 0) {
      setErrorMessage('Please select at least one day.')
      return
    }

    const firstSchedule = schedules[0]

    const payload = {
      title: form.title.trim(),
      specialization: form.specialization.trim(),
      description: form.description.trim(),
      schedules,
      days: schedules.map((item) => item.day),
      startTime: firstSchedule.startTime,
      endTime: firstSchedule.endTime,
      slotDurationMinutes: Number(form.slotDurationMinutes),
      consultationFee: Number(form.consultationFee),
      roomNumber: form.roomNumber.trim(),
      status: form.status,
    }

    setSubmitting(true)
    try {
      await apiClient.post('/api/doctor-gigs', payload)
      setSuccessMessage('Gig created successfully.')
      setForm((current) => ({
        ...current,
        title: '',
        description: '',
        consultationFee: '',
        roomNumber: '',
        schedulesByDay: dayOptions.reduce((acc, day) => {
          acc[day] = emptySchedule()
          return acc
        }, {}),
      }))
    } catch (error) {
      const apiMessage =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0]?.msg ||
        'Failed to create gig.'
      setErrorMessage(apiMessage)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell
      sidebar={<DoctorSidebar items={sidebarItems} onLogout={logout} />}
      header={<DoctorTopbar doctor={doctor} onLogout={logout} />}
    >
      <div className="px-6 py-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
          <h2 className="text-2xl font-semibold text-slate-900">Create Appointment Gig</h2>
          <p className="mt-2 text-sm text-slate-500">Select days and set separate time slots for each day.</p>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Title</span>
                <input
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Morning OPD"
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Specialization</span>
                <input
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                  value={form.specialization}
                  onChange={(e) => updateField('specialization', e.target.value)}
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Consultation Fee</span>
                <input
                  type="number"
                  min="0"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                  value={form.consultationFee}
                  onChange={(e) => updateField('consultationFee', e.target.value)}
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Room Number</span>
                <input
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                  value={form.roomNumber}
                  onChange={(e) => updateField('roomNumber', e.target.value)}
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Slot Duration (Minutes)</span>
                <input
                  type="number"
                  min="5"
                  max="120"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                  value={form.slotDurationMinutes}
                  onChange={(e) => updateField('slotDurationMinutes', e.target.value)}
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Status</span>
                <select
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                  value={form.status}
                  onChange={(e) => updateField('status', e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </select>
              </label>
            </div>

            <label className="block space-y-2 text-sm font-medium text-slate-700">
              <span>Description</span>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-sky-300"
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Consultation details"
              />
            </label>

            <div className="rounded-2xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-sky-700">Day-wise schedule</h3>
              <div className="mt-4 space-y-3">
                {dayOptions.map((day) => {
                  const dayState = form.schedulesByDay[day]
                  return (
                    <div key={day} className="rounded-xl border border-slate-200 p-3">
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={dayState.enabled}
                          onChange={(e) => updateDaySchedule(day, 'enabled', e.target.checked)}
                        />
                        <span className="text-sm font-semibold text-slate-800">{day}</span>
                      </label>

                      {dayState.enabled ? (
                        <div className="mt-3 grid gap-3 md:grid-cols-3">
                          <label className="space-y-1 text-xs font-medium text-slate-600">
                            <span>Start</span>
                            <input
                              type="time"
                              value={dayState.startTime}
                              onChange={(e) => updateDaySchedule(day, 'startTime', e.target.value)}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-sky-300"
                              required
                            />
                          </label>

                          <label className="space-y-1 text-xs font-medium text-slate-600">
                            <span>End</span>
                            <input
                              type="time"
                              value={dayState.endTime}
                              onChange={(e) => updateDaySchedule(day, 'endTime', e.target.value)}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-sky-300"
                              required
                            />
                          </label>

                          <label className="space-y-1 text-xs font-medium text-slate-600">
                            <span>Max Patients</span>
                            <input
                              type="number"
                              min="1"
                              value={dayState.maxPatients}
                              onChange={(e) => updateDaySchedule(day, 'maxPatients', e.target.value)}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-sky-300"
                              required
                            />
                          </label>
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </div>

            {errorMessage ? <p className="text-sm font-medium text-rose-600">{errorMessage}</p> : null}
            {successMessage ? <p className="text-sm font-medium text-emerald-600">{successMessage}</p> : null}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Create Appointment Gig'}
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  )
}
