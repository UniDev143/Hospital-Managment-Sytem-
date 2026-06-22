import { Navigate } from 'react-router-dom'
import { useDoctorApp } from '../../context/DoctorAppContext.jsx'

export default function DoctorRouteGuard({ children }) {
  const { doctor, sessionChecked } = useDoctorApp()

  if (!sessionChecked) {
    return null
  }

  if (!doctor) {
    return <Navigate to="/login" replace />
  }

  return children
}