import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../lib/apiClient'

export default function LabDashboard() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [searching, setSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [message, setMessage] = useState('')

  const [reportTitle, setReportTitle] = useState('')
  const [reportType, setReportType] = useState('')
  const [notes, setNotes] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const extractPatients = (payload) => {
    if (!payload) return []
    if (Array.isArray(payload)) return payload

    const directCandidates = [
      payload.patients,
      payload.data,
      payload.results,
      payload.items,
      payload.patient ? [payload.patient] : null,
    ]

    for (const candidate of directCandidates) {
      if (Array.isArray(candidate)) return candidate
    }

    if (payload.data && typeof payload.data === 'object') {
      if (Array.isArray(payload.data.patients)) return payload.data.patients
      if (Array.isArray(payload.data.data)) return payload.data.data
    }

    return []
  }

  const resultText = useMemo(() => {
    if (!name.trim() || !phone.trim()) return 'Enter both patient name and phone number to verify.'
    if (searching) return 'Searching patients...'
    if (!hasSearched) return 'Click Search to verify patient.'
    if (patients.length === 0) return 'No patient found with this name and phone.'
    return `${patients.length} patient(s) found.`
  }, [name, phone, searching, hasSearched, patients])

  const logout = async () => {
    try {
      await apiClient.post('/api/staff/logout')
    } catch {
      // Clear local session even if API call fails.
    }
    localStorage.removeItem('lab_staff_session')
    navigate('/login')
  }

  const searchPatients = async (event) => {
    event.preventDefault()
    const trimmedName = name.trim()
    const normalizedPhone = phone.trim().replace(/\D/g, '')
    setMessage('')

    if (!trimmedName || !normalizedPhone) {
      setMessage('Both name and phone are required for verification.')
      setHasSearched(false)
      setPatients([])
      setSelectedPatient(null)
      return
    }

    setSearching(true)
    try {
      const response = await apiClient.get('/api/lab/patients', {
        params: { name: trimmedName, phone: normalizedPhone },
      })
      const list = extractPatients(response?.data)
      setHasSearched(true)
      setPatients(list)
      setSelectedPatient(list.length === 1 ? list[0] : null)
    } catch (error) {
      setHasSearched(true)
      setPatients([])
      setSelectedPatient(null)
      setMessage(error?.response?.data?.message || 'Failed to search patients')
    } finally {
      setSearching(false)
    }
  }

  const onUploadReport = async (event) => {
    event.preventDefault()
    setMessage('')

    if (!selectedPatient?._id) {
      setMessage('Please select a patient before uploading a report.')
      return
    }

    if (!file) {
      setMessage('Please choose a report file to upload.')
      return
    }

    const formData = new FormData()
    formData.append('patientId', selectedPatient._id)
    formData.append('reportTitle', reportTitle)
    formData.append('reportType', reportType)
    formData.append('notes', notes)
    formData.append('file', file)

    setUploading(true)
    try {
      const response = await apiClient.post('/api/lab/reports', formData)
      const report = response?.data?.report
      setMessage(report ? 'Report uploaded successfully.' : 'Upload completed.')
      setReportTitle('')
      setReportType('')
      setNotes('')
      setFile(null)
      const input = document.getElementById('lab-report-file-input')
      if (input) input.value = ''
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Failed to upload report')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Lab Dashboard</h1>
          <nav className="flex items-center gap-2">
            <button
              type="button"
              className="px-4 py-2 rounded-md bg-blue-600 text-white font-medium"
            >
              Add Reports
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-md bg-slate-700 text-white font-medium"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Find Patient</h2>
          <form onSubmit={searchPatients} className="space-y-3">
            <label className="block">
              <span className="text-sm text-slate-600">Patient Name</span>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ali Ahmed"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-600">Phone Number</span>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 03001234567"
              />
            </label>
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2 rounded-md bg-slate-800 text-white disabled:opacity-70"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>

          <p className="text-sm text-slate-600 mt-4">{resultText}</p>

          <div className="mt-4 space-y-2 max-h-80 overflow-auto">
            {patients.map((patient) => (
              <button
                key={patient._id}
                type="button"
                onClick={() => setSelectedPatient(patient)}
                className={`w-full text-left border rounded-md px-3 py-2 transition ${
                  selectedPatient?._id === patient._id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-medium">{patient.name || 'Unnamed Patient'}</div>
                <div className="text-sm text-slate-500">{patient.phone || 'No phone'}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Upload Report</h2>
          <div className="mb-3 text-sm text-slate-600">
            Selected patient:{' '}
            <span className="font-medium text-slate-900">
              {selectedPatient ? `${selectedPatient.name} (${selectedPatient.phone || 'No phone'})` : 'None'}
            </span>
          </div>
          <form onSubmit={onUploadReport} className="space-y-3">
            <label className="block">
              <span className="text-sm text-slate-600">Report title</span>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="CBC, X-Ray Chest, Lipid Profile"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-600">Report type</span>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                placeholder="Blood Test / Radiology / Pathology"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-600">Notes</span>
              <textarea
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-600">File</span>
              <input
                id="lab-report-file-input"
                type="file"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
              />
            </label>

            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-2 rounded-md bg-emerald-600 text-white disabled:opacity-70"
            >
              {uploading ? 'Uploading...' : 'Upload Report'}
            </button>
          </form>

          {message && (
            <p className="mt-4 text-sm text-slate-700">{message}</p>
          )}
        </section>
      </main>
    </div>
  )
}
