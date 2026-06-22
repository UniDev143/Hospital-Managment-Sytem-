import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/layout/AppShell.jsx'
import DoctorSidebar from '../components/dashboard/DoctorSidebar.jsx'
import DoctorTopbar from '../components/dashboard/DoctorTopbar.jsx'
import { useDoctorApp } from '../context/DoctorAppContext.jsx'
import apiClient from '../lib/apiClient.js'

const dayOptions = ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const statusTone = {
  unconfirmed: 'bg-amber-50 text-amber-700 ring-1 ring-amber-100',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100',
  completed: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
  no_show: 'bg-rose-50 text-rose-700 ring-1 ring-rose-100',
  cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-rose-100',
}

const formatDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export default function DoctorAppointmentsPage() {
  const { doctor, sidebarItems, logout } = useDoctorApp()
  const [appointments, setAppointments] = useState([])
  const [selectedDay, setSelectedDay] = useState('All')
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null)
  const [patientModalAppointmentId, setPatientModalAppointmentId] = useState(null)
  const [patientReports, setPatientReports] = useState([])
  const [loadingReports, setLoadingReports] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const loadAppointments = async () => {
      setLoading(true)
      setErrorMessage('')
      try {
        const response = await apiClient.get('/api/appointments/doctor')
        const nextAppointments = response.data?.appointments || []
        setAppointments(nextAppointments)
        if (nextAppointments.length > 0) {
          setSelectedAppointmentId((current) => current || nextAppointments[0]._id)
        }
      } catch (error) {
        setErrorMessage(error?.response?.data?.message || 'Failed to load appointments.')
      } finally {
        setLoading(false)
      }
    }

    loadAppointments()
  }, [])

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => selectedDay === 'All' || appointment.gigScheduleDay === selectedDay)
      .sort((left, right) => {
        const leftDate = new Date(left.appointmentDate).getTime()
        const rightDate = new Date(right.appointmentDate).getTime()
        if (leftDate !== rightDate) return leftDate - rightDate
        return String(left.appointmentTime).localeCompare(String(right.appointmentTime))
      })
  }, [appointments, selectedDay])

  const selectedAppointment = useMemo(() => {
    return filteredAppointments.find((appointment) => appointment._id === selectedAppointmentId) || filteredAppointments[0] || null
  }, [filteredAppointments, selectedAppointmentId])

  const patientModalAppointment = useMemo(() => {
    return appointments.find((appointment) => appointment._id === patientModalAppointmentId) || null
  }, [appointments, patientModalAppointmentId])

  useEffect(() => {
    if (selectedAppointment && selectedAppointment._id !== selectedAppointmentId) {
      setSelectedAppointmentId(selectedAppointment._id)
    }
  }, [selectedAppointment, selectedAppointmentId])

  const markCompleted = async (appointmentId) => {
    setUpdatingId(appointmentId)
    setErrorMessage('')
    try {
      const response = await apiClient.patch(`/api/appointments/${appointmentId}/status`, {
        status: 'completed',
      })
      const updatedAppointment = response.data?.appointment
      setAppointments((current) => current.map((item) => (item._id === appointmentId ? updatedAppointment : item)))
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || 'Failed to update appointment.')
    } finally {
      setUpdatingId('')
    }
  }

  const openPatientModal = (appointmentId) => {
    setPatientModalAppointmentId(appointmentId)
  }

  // fetch reports whenever patient modal opens
  useEffect(() => {
    const fetchReports = async () => {
      if (!patientModalAppointment) return
      const patientId = patientModalAppointment.patientId?._id || patientModalAppointment.patientId
      if (!patientId) return
      setLoadingReports(true)
      try {
        const resp = await apiClient.get(`/api/lab/patients/${patientId}/reports`)
        setPatientReports(resp.data?.reports || [])
      } catch (err) {
        console.error('Failed to fetch patient reports', err)
        setPatientReports([])
      } finally {
        setLoadingReports(false)
      }
    }

    fetchReports()
  }, [patientModalAppointment])

  return (
    <AppShell
      sidebar={<DoctorSidebar items={sidebarItems} onLogout={logout} />}
      header={<DoctorTopbar doctor={doctor} onLogout={logout} />}
    >
      <div className="space-y-6 px-4 py-4 lg:px-6 lg:py-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-sky-600">Appointments</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">Appointments you need to handle</h2>
              <p className="mt-2 text-sm text-slate-500">Sort by day, inspect patient info, and complete only confirmed appointments.</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {dayOptions.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${selectedDay === day ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorMessage ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{errorMessage}</div> : null}

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-1 pb-4">
              <h3 className="text-lg font-semibold text-slate-900">Daily queue</h3>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                {filteredAppointments.length} appointments
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {loading ? <p className="text-sm text-slate-500">Loading appointments...</p> : null}
              {!loading && filteredAppointments.length === 0 ? <p className="text-sm text-slate-500">No appointments found for this day.</p> : null}

              {filteredAppointments.map((appointment) => {
                const isSelected = selectedAppointment?._id === appointment._id
                const canComplete = appointment.status === 'confirmed'
                return (
                  <button
                    key={appointment._id}
                    type="button"
                    onClick={() => setSelectedAppointmentId(appointment._id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${isSelected ? 'border-sky-300 bg-sky-50/70' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            openPatientModal(appointment._id)
                          }}
                          className="text-left text-base font-semibold text-slate-900 transition hover:text-sky-700"
                        >
                          {appointment.patientId?.name || 'Patient'}
                        </button>
                        <p className="mt-1 text-sm text-slate-500">{appointment.gigId?.title || 'Appointment'} • {formatDate(appointment.appointmentDate)} • {appointment.appointmentTime}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${statusTone[appointment.status] || statusTone.unconfirmed}`}>
                        {appointment.status}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
                      <span>{appointment.gigScheduleDay} • Room {appointment.roomNumber}</span>
                      <span>{canComplete ? 'Ready for completion after checkup' : 'Cannot change until confirmed'}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Patient brief</h3>

            {selectedAppointment ? (
              <div className="mt-5 space-y-5">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xl font-semibold text-slate-900">{selectedAppointment.patientId?.name || 'Patient'}</p>
                  <p className="mt-1 text-sm text-slate-500">{selectedAppointment.patientId?.gender || 'N/A'} • {selectedAppointment.patientId?.bloodGroup || 'Blood group N/A'}</p>
                  <p className="mt-3 text-sm text-slate-600">{selectedAppointment.reasonForVisit || 'No reason for visit provided.'}</p>
                  <button
                    type="button"
                    onClick={() => openPatientModal(selectedAppointment._id)}
                    className="mt-4 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
                  >
                    View patient details
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Contact</p>
                    <p className="mt-2 text-sm text-slate-700">{selectedAppointment.patientId?.phone || 'No phone'}</p>
                    <p className="mt-1 text-sm text-slate-500">{selectedAppointment.patientId?.email || 'No email'}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Appointment</p>
                    <p className="mt-2 text-sm text-slate-700">{formatDate(selectedAppointment.appointmentDate)} at {selectedAppointment.appointmentTime}</p>
                    <p className="mt-1 text-sm text-slate-500">{selectedAppointment.gigId?.specialization || doctor?.specialty || 'General'}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Emergency contact</p>
                  <p className="mt-2 text-sm text-slate-700">{selectedAppointment.patientId?.emergencyContact?.name || 'Not added'}</p>
                  <p className="mt-1 text-sm text-slate-500">{selectedAppointment.patientId?.emergencyContact?.phone || 'No phone available'}</p>
                </div>

                <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Status action</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {selectedAppointment.status === 'confirmed'
                          ? 'After checkup, you can complete this appointment.'
                          : 'This appointment must be confirmed before it can be completed.'}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${statusTone[selectedAppointment.status] || statusTone.unconfirmed}`}>
                      {selectedAppointment.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={selectedAppointment.status !== 'confirmed' || updatingId === selectedAppointment._id}
                    onClick={() => markCompleted(selectedAppointment._id)}
                    className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {updatingId === selectedAppointment._id ? 'Updating...' : 'Mark as completed'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-5 text-sm text-slate-500">Select an appointment to view the patient summary.</p>
            )}
          </aside>
        </div>

        {patientModalAppointment ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-6">
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.24em] text-sky-600">Patient details</p>
                  <h3 className="mt-2 text-2xl font-semibold text-slate-900">{patientModalAppointment.patientId?.name || 'Patient'}</h3>
                  <p className="mt-1 text-sm text-slate-500">{patientModalAppointment.patientId?.gender || 'N/A'} • {patientModalAppointment.patientId?.bloodGroup || 'Blood group N/A'}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setPatientModalAppointmentId(null)}
                  className="rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Contact</p>
                  <p className="mt-3 text-sm text-slate-700">Phone: {patientModalAppointment.patientId?.phone || 'No phone'}</p>
                  <p className="mt-1 text-sm text-slate-500">Email: {patientModalAppointment.patientId?.email || 'No email'}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Emergency contact</p>
                  <p className="mt-3 text-sm text-slate-700">{patientModalAppointment.patientId?.emergencyContact?.name || 'Not added'}</p>
                  <p className="mt-1 text-sm text-slate-500">{patientModalAppointment.patientId?.emergencyContact?.phone || 'No phone available'}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Relation</p>
                  <p className="mt-3 text-sm text-slate-700">{patientModalAppointment.patientId?.relationType || patientModalAppointment.patientId?.relation || 'Self / not provided'}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Visit summary</p>
                  <p className="mt-3 text-sm text-slate-700">{patientModalAppointment.reasonForVisit || 'No reason for visit provided.'}</p>
                  <p className="mt-1 text-sm text-slate-500">{formatDate(patientModalAppointment.appointmentDate)} at {patientModalAppointment.appointmentTime}</p>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-semibold text-slate-900">Lab Reports</h4>
                {loadingReports ? <p className="text-sm text-slate-500 mt-2">Loading reports...</p> : null}
                {!loadingReports && patientReports.length === 0 ? <p className="text-sm text-slate-500 mt-2">No lab reports found.</p> : null}
                {!loadingReports && patientReports.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {patientReports.map((r) => (
                      <li key={r._id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{r.reportTitle || r.fileName || 'Report'}</div>
                          <div className="text-sm text-slate-500">{r.reportType || r.mimeType || ''}</div>
                        </div>
                        <a className="text-sky-600 underline text-sm" href={r.fileUrl} target="_blank" rel="noreferrer">View File</a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPatientModalAppointmentId(null)}
                  className="rounded-2xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  )
}
