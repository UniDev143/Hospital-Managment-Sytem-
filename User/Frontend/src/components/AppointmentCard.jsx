import React from 'react'
import { assets } from '../assets/assets.js'
import { useContext, useState } from 'react'
import { AppContext } from '../context/Context'

const AppointmentCard = ({ appointment }) => {
  const { fetchPatientReports } = useContext(AppContext)
  const [showModal, setShowModal] = useState(false)
  const [reports, setReports] = useState([])
  const [loadingReports, setLoadingReports] = useState(false)
  const appointmentDate = appointment?.appointmentDate
    ? new Date(appointment.appointmentDate).toLocaleDateString()
    : 'N/A'

  return (
    <div className="border border-gray-200 rounded-lg p-6 mb-4 flex flex-col sm:flex-row gap-6 hover:shadow-md transition">
      {/* Doctor Image */}
      <div className="shrink-0">
        <img
          src={assets.profile_pic}
          alt={appointment?.gigId?.title || 'Doctor'}
          className="w-32 h-32 bg-blue-50 rounded-lg object-cover"
        />
      </div>

      {/* Doctor Info */}
      <div className="flex-1">
        <h3 className="text-xl font-semibold text-gray-900 mb-1">
          {appointment?.gigId?.title || 'Appointment'}
        </h3>
        <p className="text-gray-600 mb-3">{appointment?.gigId?.specialization || 'General'}</p>
        
        <div className="mb-3">
          <p className="font-semibold text-gray-700">Patient:</p>
          <p className="text-gray-600 text-sm">{appointment?.patientId?.name || 'N/A'}</p>
          <p className="text-gray-600 text-sm">Room: {appointment?.roomNumber || '-'}</p>
        </div>

        <p className="text-gray-700">
          <span className="font-semibold">Date & Time:</span> {appointmentDate} | {appointment?.appointmentTime || 'N/A'}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:justify-center">
        <button className="px-8 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">
          Pay Online
        </button>
        <button className="px-8 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition" onClick={async () => {
          // open patient details modal and fetch reports
          setShowModal(true)
          setLoadingReports(true)
          const patientId = appointment?.patientId?._id || appointment?.patientId
          const resp = await fetchPatientReports(patientId)
          setReports(resp.reports || [])
          setLoadingReports(false)
        }}>
          View Patient Details
        </button>
        <button className="px-8 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition">
          {appointment?.status || 'Pending'}
        </button>
      </div>

      {showModal ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
          <div className='bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
            <div className='flex justify-between items-center p-4 border-b'>
              <h3 className='text-lg font-semibold'>Patient Details</h3>
              <button onClick={() => setShowModal(false)} className='text-xl'>×</button>
            </div>
            <div className='p-4 space-y-3'>
              <p className='font-semibold'>{appointment?.patientId?.name || 'Patient'}</p>
              <p className='text-sm text-gray-600'>Phone: {appointment?.patientId?.phone || '-'}</p>
              <p className='text-sm text-gray-600'>DOB: {appointment?.patientId?.dob || '-'}</p>

              <div className='mt-4'>
                <h4 className='font-semibold mb-2'>Lab Reports</h4>
                {loadingReports ? <p>Loading reports...</p> : null}
                {!loadingReports && reports.length === 0 ? <p className='text-sm text-gray-500'>No reports found.</p> : null}
                <ul className='space-y-2'>
                  {reports.map((r) => (
                    <li key={r._id} className='p-2 border rounded-lg flex justify-between items-center'>
                      <div>
                        <div className='font-medium'>{r.reportTitle || r.fileName || 'Report'}</div>
                        <div className='text-sm text-gray-500'>{r.reportType || r.mimeType || ''}</div>
                      </div>
                      <a className='text-blue-600 underline' href={r.fileUrl} target='_blank' rel='noreferrer'>View File</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default AppointmentCard
