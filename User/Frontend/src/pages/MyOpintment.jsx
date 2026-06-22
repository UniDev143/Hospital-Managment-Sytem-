import React, { useContext, useEffect } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import { AppContext } from '../context/Context'

const MyOpintment = () => {
  const { appointments, fetchMyAppointments, token } = useContext(AppContext)

  useEffect(() => {
    if (token) {
      fetchMyAppointments()
    }
  }, [token])

  return (
    <div className="py-8">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6 pb-3 border-b">
        My appointments
      </h1>
      
      <div className="max-w-5xl">
        {appointments && appointments.length > 0 ? (
          appointments.map((appointment) => (
            <AppointmentCard key={appointment._id} appointment={appointment} />
          ))
        ) : (
          <p className="text-gray-600 text-center py-6">No appointments booked yet.</p>
        )}
      </div>
    </div>
  )
}

export default MyOpintment
