import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AppContext } from '../context/Context.jsx'
import { assets } from '../assets/assets.js'

const dayOrder = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const getNextDateForDay = (dayLabel) => {
  const now = new Date()
  const targetDay = dayOrder.indexOf(dayLabel)
  if (targetDay === -1) return null

  const date = new Date(now)
  const delta = (targetDay - date.getDay() + 7) % 7
  date.setDate(date.getDate() + delta)
  return date
}

const generateTimeSlots = (startTime, endTime, slotDurationMinutes) => {
  const [startH, startM] = String(startTime).split(':').map(Number)
  const [endH, endM] = String(endTime).split(':').map(Number)
  if ([startH, startM, endH, endM].some(Number.isNaN)) return []

  const start = new Date()
  const end = new Date()
  start.setHours(startH, startM, 0, 0)
  end.setHours(endH, endM, 0, 0)

  const slots = []
  const step = Number(slotDurationMinutes) > 0 ? Number(slotDurationMinutes) : 20
  while (start <= end) {
    slots.push(
      start.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    )
    start.setMinutes(start.getMinutes() + step)
  }
  return slots
}

const Appointment = () => {
  const { docId } = useParams()
  const {
    doctors,
    patients,
    currencySymbol,
    fetchDoctorGigs,
    createPatient,
    bookAppointment,
    fetchMyAppointments,
    fetchMyPatients,
  } = useContext(AppContext)

  const [docInfo, setDocInfo] = useState(null)
  const [gigs, setGigs] = useState([])
  const [selectedGigId, setSelectedGigId] = useState('')
  const [selectedDay, setSelectedDay] = useState('')
  const [slotTime, setSlotTime] = useState('')
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [useExistingPatient, setUseExistingPatient] = useState(true)
  const [formData, setFormData] = useState({
    patientName: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'male',
    relation: 'myself',
    relationType: '',
    reasonForVisit: '',
  })

  const selectedGig = useMemo(
    () => gigs.find((gig) => gig._id === selectedGigId) || null,
    [gigs, selectedGigId]
  )

  const selectedSchedule = useMemo(() => {
    if (!selectedGig) return null
    return (selectedGig.schedules || []).find((schedule) => schedule.day === selectedDay) || null
  }, [selectedGig, selectedDay])

  const timeSlots = useMemo(() => {
    if (!selectedSchedule || !selectedGig) return []
    return generateTimeSlots(selectedSchedule.startTime, selectedSchedule.endTime, selectedGig.slotDurationMinutes)
  }, [selectedGig, selectedSchedule])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleBookAppointment = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!selectedGig || !selectedSchedule || !slotTime) {
      setErrorMessage('Select gig, day, and time first.')
      return
    }

    setSubmitting(true)
    try {
      let patientId = selectedPatientId

      if (!useExistingPatient || !patientId) {
        const patientPayload = {
          name: formData.patientName,
          email: formData.email || undefined,
          phone: formData.phone || undefined,
          gender: formData.gender,
          dob: formData.dob,
          relation: formData.relation,
          relationType: formData.relation === 'other' ? formData.relationType : undefined,
        }

        const created = await createPatient(patientPayload)
        if (!created.success || !created.patient?._id) {
          setErrorMessage(created.message || 'Failed to create patient')
          return
        }
        patientId = created.patient._id
      }

      const appointmentDate = getNextDateForDay(selectedSchedule.day)
      if (!appointmentDate) {
        setErrorMessage('Invalid day selected')
        return
      }

      const response = await bookAppointment({
        patientId,
        gigId: selectedGig._id,
        appointmentDate: appointmentDate.toISOString(),
        appointmentTime: slotTime,
        reasonForVisit: formData.reasonForVisit || undefined,
      })

      if (!response.success) {
        setErrorMessage(response.message)
        return
      }

      await fetchMyAppointments()
      await fetchMyPatients()
      alert('Appointment booked successfully!')
      setShowBookingForm(false)
      setSelectedPatientId('')
      setUseExistingPatient(patients.length > 0)
      setSlotTime('')
      setFormData({
        patientName: '',
        email: '',
        phone: '',
        dob: '',
        gender: 'male',
        relation: 'myself',
        relationType: '',
        reasonForVisit: '',
      })
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    const doctor = doctors.find((doc) => doc._id === docId)
    setDocInfo(doctor || null)
  }, [doctors, docId])

  useEffect(() => {
    const loadGigs = async () => {
      if (!docId) return
      const response = await fetchDoctorGigs(docId)
      const doctorGigs = (response.gigs || []).filter((gig) => gig.status === 'active')
      setGigs(doctorGigs)
      if (doctorGigs.length > 0) {
        setSelectedGigId(doctorGigs[0]._id)
        setSelectedDay(doctorGigs[0].schedules?.[0]?.day || '')
      }
    }

    loadGigs()
  }, [docId, fetchDoctorGigs])

  useEffect(() => {
    setUseExistingPatient(patients.length > 0)
  }, [patients.length])

  useEffect(() => {
    if (!selectedGig) return
    const hasDay = (selectedGig.schedules || []).some((schedule) => schedule.day === selectedDay)
    if (!hasDay) {
      setSelectedDay(selectedGig.schedules?.[0]?.day || '')
    }
    setSlotTime('')
  }, [selectedGig, selectedDay])

  if (!docInfo) {
    return <p className='py-10 text-gray-500'>Loading doctor...</p>
  }

  return (
    <div>
      <div className='flex flex-col sm:flex-row gap-4'>
      
        <div className='flex-1 border rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 -mt-20 sm:mt-0'>
          <p className='flex items-center gap-2 text-2xl font-medium text-gray-900'>
            {docInfo.name}
            <img className='w-5' src={assets.verified_icon} alt='' />
          </p>
          <div className='flex items-center gap-2 text-sm mt-1 text-gray-600'>
            <p>{docInfo.degree} - {docInfo.speciality}</p>
            <button className='py-0.5 px-2 border text-xs rounded-full'>{docInfo.experience}</button>
          </div>

          <div>
            <p className='flex items-center gap-1 text-sm font-medium text-gray-900 mt-3'>
              About <img src={assets.info_icon} alt='' />
            </p>
            <p className='text-sm text-gray-500 max-w-700px mt-1'>{docInfo.about}</p>
          </div>
        </div>
      </div>

      <div className='sm:ml-72 sm:pl-4 mt-8 font-medium text-gray-700'>
        <p className='text-lg font-semibold mb-6'>Booking Slots</p>

        <div className='mb-6'>
          <p className='mb-3 font-semibold text-gray-700'>Select Gig</p>
          <div className='flex flex-wrap gap-3'>
            {gigs.map((gig) => (
              <button
                key={gig._id}
                type='button'
                onClick={() => setSelectedGigId(gig._id)}
                className={`px-4 py-3 rounded-lg border-2 text-sm ${selectedGigId === gig._id ? 'bg-blue-700 border-blue-700 text-white' : 'border-gray-200 text-gray-700'}`}
              >
                {gig.title} • {currencySymbol}{gig.consultationFee}
              </button>
            ))}
          </div>
          {gigs.length === 0 ? <p className='text-sm text-gray-500 mt-2'>No active gig available for this doctor.</p> : null}
        </div>

        {selectedGig ? (
          <>
            <div className='flex gap-3 w-full overflow-x-auto mb-8 pb-2'>
              {(selectedGig.schedules || []).map((schedule) => {
                const date = getNextDateForDay(schedule.day)
                return (
                  <div
                    key={schedule.day}
                    onClick={() => setSelectedDay(schedule.day)}
                    className={`flex flex-col items-center gap-2 py-6 px-5 rounded-lg cursor-pointer min-w-fit transition-all duration-300 border-2 ${selectedDay === schedule.day ? 'bg-blue-700 border-blue-700 text-white shadow-lg' : 'border-gray-200 hover:border-blue-700'}`}
                  >
                    <p className='text-sm font-medium'>{schedule.day}</p>
                    <p className='text-lg font-bold'>{date ? date.getDate() : '-'}</p>
                  </div>
                )
              })}
            </div>

            <div className='mb-8'>
              <p className='mb-4 font-semibold text-gray-700'>Select Time Slot</p>
              <div className='grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3'>
                {timeSlots.map((slot) => (
                  <div
                    key={slot}
                    onClick={() => setSlotTime(slot)}
                    className={`px-4 py-3 rounded-lg text-center cursor-pointer font-medium transition-all duration-300 border-2 hover:shadow-lg ${slotTime === slot ? 'bg-blue-700 text-white border-blue-700 shadow-lg scale-105' : 'border-gray-200 text-gray-700 hover:border-blue-700'}`}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>

            {slotTime ? (
              <button
                onClick={() => setShowBookingForm(true)}
                className='bg-blue-700 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-800 hover:shadow-xl transform hover:scale-105 transition-all duration-300'
              >
                Book an appointment
              </button>
            ) : null}
          </>
        ) : null}
      </div>

      {showBookingForm ? (
        <div className='fixed inset-0 backdrop-blur-md flex items-center justify-center z-50 p-4'>
          <div className='bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto'>
            <div className='sticky top-0 bg-blue-700 text-white px-6 py-4 flex justify-between items-center'>
              <h3 className='text-xl font-semibold'>Patient Information</h3>
              <button onClick={() => setShowBookingForm(false)} className='text-2xl hover:opacity-80 transition'>×</button>
            </div>

            <form onSubmit={handleBookAppointment} className='p-6 space-y-4'>
              {errorMessage ? <p className='text-sm text-red-600'>{errorMessage}</p> : null}

              {patients.length > 0 ? (
                <div className='space-y-3'>
                  <label className='flex items-center gap-2 text-sm'>
                    <input type='checkbox' checked={useExistingPatient} onChange={(e) => setUseExistingPatient(e.target.checked)} />
                    Use existing patient
                  </label>
                  {useExistingPatient ? (
                    <select
                      value={selectedPatientId}
                      onChange={(e) => setSelectedPatientId(e.target.value)}
                      className='w-full px-4 py-2 border border-gray-300 rounded-lg'
                    >
                      <option value=''>Select patient</option>
                      {patients.map((patient) => (
                        <option key={patient._id} value={patient._id}>{patient.name} ({patient.gender})</option>
                      ))}
                    </select>
                  ) : null}
                </div>
              ) : null}

              {!useExistingPatient || patients.length === 0 ? (
                <>
                  <input type='text' name='patientName' value={formData.patientName} onChange={handleInputChange} placeholder='Patient name' className='w-full px-4 py-2 border border-gray-300 rounded-lg' required />
                  <input type='email' name='email' value={formData.email} onChange={handleInputChange} placeholder='Email' className='w-full px-4 py-2 border border-gray-300 rounded-lg' />
                  <input type='tel' name='phone' value={formData.phone} onChange={handleInputChange} placeholder='Phone number' className='w-full px-4 py-2 border border-gray-300 rounded-lg' />
                  <input type='date' name='dob' value={formData.dob} onChange={handleInputChange} className='w-full px-4 py-2 border border-gray-300 rounded-lg' required />
                  <select name='gender' value={formData.gender} onChange={handleInputChange} className='w-full px-4 py-2 border border-gray-300 rounded-lg'>
                    <option value='male'>Male</option>
                    <option value='female'>Female</option>
                    <option value='other'>Other</option>
                  </select>
                  <select name='relation' value={formData.relation} onChange={handleInputChange} className='w-full px-4 py-2 border border-gray-300 rounded-lg'>
                    <option value='myself'>Myself</option>
                    <option value='other'>Other</option>
                  </select>
                  {formData.relation === 'other' ? (
                    <input type='text' name='relationType' value={formData.relationType} onChange={handleInputChange} placeholder='Relation type' className='w-full px-4 py-2 border border-gray-300 rounded-lg' required />
                  ) : null}
                </>
              ) : null}

              <textarea
                name='reasonForVisit'
                value={formData.reasonForVisit}
                onChange={handleInputChange}
                placeholder='Reason for visit'
                className='w-full px-4 py-2 border border-gray-300 rounded-lg'
              />

              <div className='bg-gray-50 p-4 rounded-lg mt-6'>
                <p className='text-sm text-gray-600'>Doctor: {docInfo.name}</p>
                <p className='text-sm text-gray-600'>Gig: {selectedGig?.title}</p>
                <p className='text-sm text-gray-600'>Day: {selectedDay}</p>
                <p className='text-sm text-gray-600'>Time: {slotTime}</p>
                <p className='text-sm text-gray-600 font-medium mt-2'>Fees: {currencySymbol}{selectedGig?.consultationFee || 0}</p>
              </div>

              <div className='flex gap-3 pt-4'>
                <button type='button' onClick={() => setShowBookingForm(false)} className='flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition'>Cancel</button>
                <button type='submit' disabled={submitting} className='flex-1 px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition font-medium disabled:opacity-50'>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Appointment
