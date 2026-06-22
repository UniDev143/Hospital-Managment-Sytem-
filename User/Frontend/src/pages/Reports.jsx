import React, { useContext, useEffect, useMemo, useState } from 'react'
import { AppContext } from '../context/Context.jsx'
import apiClient from '../lib/apiClient.js'

const formatDate = (value) => {
  if (!value) return 'Unknown date'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return date.toLocaleDateString()
}

const Reports = () => {
  const { patients, fetchMyPatients, token } = useContext(AppContext)
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [reports, setReports] = useState([])
  const [loadingPatients, setLoadingPatients] = useState(false)
  const [loadingReports, setLoadingReports] = useState(false)
  const [error, setError] = useState('')

  const selectedPatient = useMemo(
    () => (patients || []).find((p) => String(p._id) === String(selectedPatientId)) || null,
    [patients, selectedPatientId]
  )

  const loadReports = async (patientId) => {
    if (!patientId) {
      setReports([])
      return
    }

    setLoadingReports(true)
    setError('')
    try {
      const response = await apiClient.get(`/api/lab/patients/${patientId}/reports`)
      setReports(response?.data?.reports || [])
    } catch (err) {
      setReports([])
      setError(err?.response?.data?.message || 'Failed to fetch reports')
    } finally {
      setLoadingReports(false)
    }
  }

  useEffect(() => {
    if (!token) return

    const loadPatients = async () => {
      setLoadingPatients(true)
      setError('')
      const result = await fetchMyPatients()
      setLoadingPatients(false)

      if (!result?.success) {
        setError(result?.message || 'Failed to fetch patients')
      }
    }

    loadPatients()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  useEffect(() => {
    if (!patients || patients.length === 0) {
      setSelectedPatientId('')
      setReports([])
      return
    }

    const currentExists = patients.some((p) => String(p._id) === String(selectedPatientId))
    if (!currentExists) {
      const firstId = patients[0]?._id || ''
      setSelectedPatientId(firstId)
      if (firstId) loadReports(firstId)
      return
    }

    loadReports(selectedPatientId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPatientId, patients])

  if (!token) {
    return (
      <div className="py-10 text-center text-gray-600">
        Please login to view reports.
      </div>
    )
  }

  return (
    <div className="py-6 min-h-[65vh]">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <aside className="md:col-span-4 lg:col-span-3 bg-white border rounded-xl p-4">
          <h2 className="font-semibold text-gray-700 mb-3">My Patients</h2>
          {loadingPatients ? (
            <p className="text-sm text-gray-500">Loading patients...</p>
          ) : (!patients || patients.length === 0) ? (
            <p className="text-sm text-gray-500">No patients found.</p>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-auto pr-1">
              {patients.map((patient) => {
                const active = String(patient._id) === String(selectedPatientId)
                return (
                  <button
                    key={patient._id}
                    type="button"
                    onClick={() => setSelectedPatientId(patient._id)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium">{patient.name || 'Unnamed'}</div>
                    <div className="text-xs text-gray-500">{patient.phone || 'No phone'}</div>
                  </button>
                )
              })}
            </div>
          )}
        </aside>

        <section className="md:col-span-8 lg:col-span-9 bg-white border rounded-xl p-4">
          <div className="mb-4">
            <h2 className="font-semibold text-gray-700">
              {selectedPatient ? `${selectedPatient.name} - Reports` : 'Select a patient'}
            </h2>
            {selectedPatient && (
              <p className="text-sm text-gray-500">Phone: {selectedPatient.phone || 'N/A'}</p>
            )}
          </div>

          {loadingReports ? (
            <p className="text-sm text-gray-500">Loading reports...</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : reports.length === 0 ? (
            <p className="text-sm text-gray-500">No reports found for this patient.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <article key={report._id} className="border rounded-lg p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium text-gray-800">
                      {report.reportTitle || report.fileName || 'Medical Report'}
                    </h3>
                    <span className="text-xs text-gray-500">{formatDate(report.createdAt)}</span>
                  </div>

                  <p className="text-sm text-gray-600 mt-1">
                    Type: {report.reportType || 'General'}
                  </p>
                  {report.notes && (
                    <p className="text-sm text-gray-700 mt-2">{report.notes}</p>
                  )}

                  <div className="mt-3">
                    <a
                      href={report.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
                    >
                      View File
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Reports
