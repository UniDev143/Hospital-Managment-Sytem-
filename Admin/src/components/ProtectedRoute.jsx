import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { hasAllowedRole } from '../lib/roles'

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, staffUser, sessionChecked } = useAuth()
  if (!sessionChecked) return null
  if (!isAuthenticated) return <Navigate to='/login' replace />
  if (!hasAllowedRole(staffUser?.role, allowedRoles)) {
    return <Navigate to='/unauthorized' replace />
  }
  return children
}

export default ProtectedRoute