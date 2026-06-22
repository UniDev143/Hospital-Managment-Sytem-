import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import apiClient from '../lib/apiClient.js'
import {
  authHighlights,
  clinicalTools,
  dashboardStats,
  defaultDoctor,
  patientDistribution,
  quickActions,
  recentUpdates,
  scheduleItems,
  sidebarItems,
} from '../data/doctorPortalData.js'

const DoctorAppContext = createContext(null)
const STORAGE_KEY = 'doctor-portal-session'

const readSession = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const writeSession = (value) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}

const buildDoctorSession = (staffUser, specialty = '') => ({
  ...defaultDoctor,
  id: staffUser?._id,
  name: staffUser?.name || defaultDoctor.name,
  email: staffUser?.email || '',
  role: staffUser?.role || 'doctor',
  specialty: specialty || defaultDoctor.specialty,
  initials:
    staffUser?.name
      ?.split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || defaultDoctor.initials,
})

export function DoctorAppProvider({ children }) {
  const [doctor, setDoctor] = useState(() => readSession() || null)
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [sessionChecked, setSessionChecked] = useState(false)

  useEffect(() => {
    if (doctor) {
      writeSession(doctor)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [doctor])

  const syncDoctorSession = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/staff/me')
      const staffUser = response?.data?.staffUser

      // Doctor portal accepts only verified, active doctor accounts.
      if (
        !staffUser ||
        staffUser.role !== 'doctor' ||
        staffUser.status !== 'verified' ||
        staffUser.isActive === false
      ) {
        setDoctor(null)
        return false
      }

      setDoctor((prev) => {
        const next = buildDoctorSession(staffUser, prev?.specialty)
        if (
          prev &&
          prev.id === next.id &&
          prev.name === next.name &&
          prev.email === next.email &&
          prev.role === next.role &&
          prev.specialty === next.specialty
        ) {
          return prev
        }
        return next
      })
      return true
    } catch {
      setDoctor(null)
      return false
    } finally {
      setSessionChecked(true)
    }
  }, [])

  useEffect(() => {
    // Ensure localStorage session is always aligned with backend cookie session.
    syncDoctorSession()

    const onFocus = () => {
      syncDoctorSession()
    }

    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [syncDoctorSession])

  const login = useCallback(async ({ email, password }) => {
    setLoading(true)
    try {
      const response = await apiClient.post('/api/staff/login', {
        login: email,
        password,
      })

      const staffUser = response.data?.staffUser
      if (!staffUser || staffUser.role !== 'doctor') {
        throw new Error('Only doctor accounts can use this portal')
      }

      const nextDoctor = buildDoctorSession(staffUser)
      setDoctor(nextDoctor)
      setSessionChecked(true)
      return nextDoctor
    } catch (error) {
      const message = error?.response?.data?.message || 'Login failed'
      throw new Error(message)
    } finally {
      setLoading(false)
    }
  }, [])

  const signup = useCallback(async ({
    name,
    email,
    specialty,
    licenseNumber,
    qualifications,
    experienceYears,
    bio,
    password,
  }) => {
    setLoading(true)
    try {
      const employeeId = `DOC-${Date.now().toString().slice(-6)}`
      const createResponse = await apiClient.post('/api/staff', {
        employeeId,
        name,
        email,
        password,
        role: 'doctor',
        doctorProfile: {
          specialization: specialty,
          licenseNumber,
          qualifications,
          experienceYears,
          bio,
          isAcceptingPatients: true,
        },
      })

      const createdStaff = createResponse?.data?.staffUser
      if (createdStaff?.status === 'verified') {
        const loginResponse = await apiClient.post('/api/staff/login', {
          login: email,
          password,
        })
        const nextDoctor = buildDoctorSession(loginResponse.data?.staffUser, specialty)
        setDoctor(nextDoctor)
        setSessionChecked(true)
        return { doctor: nextDoctor, pendingApproval: false }
      }

      return {
        doctor: null,
        pendingApproval: true,
        message: 'Account created. Please wait for admin approval before login.',
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Signup failed'
      throw new Error(message)
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/api/staff/logout')
    } catch {
      // ignore logout API errors and clear local session
    }
    setDoctor(null)
    setSessionChecked(true)
  }, [])

  const value = useMemo(
    () => ({
      doctor,
      sessionChecked,
      mode,
      setMode,
      loading,
      login,
      signup,
      logout,
      sidebarItems,
      dashboardStats,
      scheduleItems,
      quickActions,
      clinicalTools,
      patientDistribution,
      recentUpdates,
      authHighlights,
    }),
    [doctor, sessionChecked, mode, loading, login, signup, logout]
  )

  return <DoctorAppContext.Provider value={value}>{children}</DoctorAppContext.Provider>
}

export function useDoctorApp() {
  const context = useContext(DoctorAppContext)

  if (!context) {
    throw new Error('useDoctorApp must be used within DoctorAppProvider')
  }

  return context
}