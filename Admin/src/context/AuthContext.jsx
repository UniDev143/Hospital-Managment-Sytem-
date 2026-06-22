import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import apiClient from '../lib/apiClient'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [staffUser, setStaffUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [sessionChecked, setSessionChecked] = useState(false)

  useEffect(() => {
    const raw = localStorage.getItem('admin_staff_user')
    if (raw) {
      try {
        setStaffUser(JSON.parse(raw))
      } catch {
        localStorage.removeItem('admin_staff_user')
      }
    }
  }, [])

  useEffect(() => {
    // Sync localStorage auth state with actual backend cookie session.
    const validateSession = async () => {
      try {
        const { data } = await apiClient.get('/api/staff/me')
        const user = data?.staffUser || null
        if (user) {
          setStaffUser(user)
          localStorage.setItem('admin_staff_user', JSON.stringify(user))
          return true
        }
      } catch {
        // If cookie is missing/expired/wrong role session, clear stale local user.
        setStaffUser(null)
        localStorage.removeItem('admin_staff_user')
        return false
      } finally {
        setSessionChecked(true)
      }
    }

    validateSession()

    const onFocus = () => {
      validateSession()
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [])

  const login = async ({ login, password }) => {
    setLoading(true)
    try {
      const { data } = await apiClient.post('/api/staff/login', { login, password })
      const user = data?.staffUser || null
      if (user) {
        setStaffUser(user)
        localStorage.setItem('admin_staff_user', JSON.stringify(user))
      }
      setSessionChecked(true)
      return { success: true, data }
    } catch (error) {
      return {
        success: false,
        message: error?.response?.data?.message || 'Login failed',
      }
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      await apiClient.post('/api/staff/logout')
    } catch {
      // local state reset is enough
    }
    setStaffUser(null)
    localStorage.removeItem('admin_staff_user')
    setSessionChecked(true)
  }

  const value = useMemo(
    () => ({ staffUser, loading, sessionChecked, isAuthenticated: Boolean(staffUser), login, logout }),
    [staffUser, loading, sessionChecked]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)