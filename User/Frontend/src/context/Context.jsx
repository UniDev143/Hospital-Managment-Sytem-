import { createContext, useEffect, useState } from 'react'
import apiClient from '../lib/apiClient.js'

export const AppContext = createContext();

const AppContextProvider = (props) => {
    const [doctors, setDoctors] = useState([])
    const [loading, setLoading] = useState(true)
    const [token, setToken] = useState(localStorage.getItem('token') || '')
    const [userData, setUserData] = useState(null)
    const [appointments, setAppointments] = useState([])
    const [patients, setPatients] = useState([])
    const [sessionChecked, setSessionChecked] = useState(false)
    const currencySymbol = '$'
    const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

    const normalizeDoctor = (profile) => {
        const staff = profile?.staffUserId || {}
        const years = Number(profile?.experienceYears || 0)

        return {
            _id: profile?._id,
            name: staff?.name || 'Doctor',
            email: staff?.email || '',
            image: staff?.avatar || '',
            speciality: profile?.specialization || 'General',
            degree: Array.isArray(profile?.qualifications) && profile.qualifications.length
                ? profile.qualifications.join(', ')
                : 'MBBS',
            experience: `${years} Year${years === 1 ? '' : 's'}`,
            about: profile?.bio || 'Experienced doctor profile',
            fees: 0,
            profile: profile,
            address: {
                line1: 'Hospital OPD',
                line2: 'Main Branch',
            },
        }
    }

    const fetchDoctors = async () => {
        try {
            setLoading(true)
            const response = await apiClient.get('/api/doctor-gigs')
            const gigs = response?.data?.doctorGigs || []

            // Extract doctor profiles from gigs. Some gigs may populate `doctorProfile`,
            // others may only include an id in `doctorProfileId` — handle objects only.
            const profiles = gigs
                .map(g => g?.doctorProfile || g?.doctorProfileId)
                .filter(p => p && typeof p === 'object')

            // Deduplicate by _id
            const unique = []
            const seen = new Set()
            for (const p of profiles) {
                const id = p._id || p.id || null
                if (!id) continue
                if (seen.has(id)) continue
                seen.add(id)
                unique.push(p)
            }

            if (unique.length === 0) {
                // Fallback: try calling /api/doctors if gigs didn't include profiles
                const resp2 = await apiClient.get('/api/doctors')
                const doctorProfiles = resp2?.data?.doctorProfiles || []
                setDoctors(doctorProfiles.map(normalizeDoctor))
            } else {
                setDoctors(unique.map(normalizeDoctor))
            }
        } catch (error) {
            console.error('Error fetching doctors:', error)
            setDoctors([])
        } finally {
            setLoading(false)
        }
    }

    const fetchDoctorGigs = async (doctorProfileId) => {
        try {
            const query = doctorProfileId ? `?doctorProfileId=${doctorProfileId}` : ''
            const response = await apiClient.get(`/api/doctor-gigs${query}`)
            return { success: true, gigs: response?.data?.doctorGigs || [] }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to fetch doctor gigs', gigs: [] }
        }
    }

    const registerUser = async (name, email, otp) => {
        try {
            const typedOtp = String(otp || '').trim()

            // If OTP not provided yet, request it and instruct the user to enter it
            if (typedOtp.length !== 6) {
                await apiClient.post('/api/auth/request-otp', { name, email })
                return { success: false, message: 'OTP sent. Enter 6-digit OTP in password field and submit again.' }
            }

            const verifyResponse = await apiClient.post('/api/auth/verify-otp', { email, otp: typedOtp })
            localStorage.setItem('token', verifyResponse?.data?.token || 'cookie-auth')
            localStorage.setItem('userEmail', email)
            setToken(verifyResponse?.data?.token || 'cookie-auth')
            setUserData({ ...(verifyResponse?.data?.user || {}), name })
            setSessionChecked(true)
            return { success: true, message: verifyResponse?.data?.message || 'User verified successfully' }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Registration failed' }
        }
    }

    const loginUser = async (email, otp) => {
        try {
            const typedOtp = String(otp || '').trim()
            if (typedOtp.length !== 6) {
                await apiClient.post('/api/auth/request-otp', { email })
                return { success: false, message: 'OTP sent. Enter 6-digit OTP in password field and submit again.' }
            }

            const response = await apiClient.post('/api/auth/verify-otp', { email, otp: typedOtp })
            localStorage.setItem('token', response?.data?.token || 'cookie-auth')
            localStorage.setItem('userEmail', email)
            setToken(response?.data?.token || 'cookie-auth')
            setUserData(response?.data?.user || { email })
            setSessionChecked(true)
            return { success: true, message: response?.data?.message || 'Login successful' }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Login failed' }
        }
    }

    const logout = async () => {
        try {
            await apiClient.post('/api/auth/logout')
        } catch {
            // Ignore logout API failure and clear local state anyway.
        }
        localStorage.removeItem('token')
        localStorage.removeItem('userEmail')
        setToken('')
        setUserData(null)
        setAppointments([])
        setPatients([])
        setSessionChecked(true)
    }

    const validateSession = async () => {
        try {
            const response = await apiClient.get('/api/auth/me')
            const nextUser = response?.data?.user || null
            if (nextUser) {
                setUserData(nextUser)
                localStorage.setItem('token', 'cookie-auth')
                if (nextUser.email) {
                    localStorage.setItem('userEmail', nextUser.email)
                }
                setToken('cookie-auth')
                return true
            }
        } catch {
            // stale or invalid cookie
        }

        localStorage.removeItem('token')
        localStorage.removeItem('userEmail')
        setToken('')
        setUserData(null)
        setAppointments([])
        setPatients([])
        return false
    }

    const getUserData = async () => {
        try {
            const email = localStorage.getItem('userEmail') || userData?.email
            if (!email) {
                return { success: false, message: 'Email not found for status check' }
            }
            const response = await apiClient.get('/api/auth/status', { params: { email } })
            const nextUser = response?.data?.user || null
            setUserData(nextUser)
            return { success: true, user: nextUser }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to fetch user data' }
        }
    }

    const updateUserData = async () => {
        return { success: false, message: 'Profile update API is not available on backend yet' }
    }

    const fetchMyPatients = async () => {
        try {
            const response = await apiClient.get('/api/patients/mine')
            const nextPatients = response?.data?.patients || []
            setPatients(nextPatients)
            return { success: true, patients: nextPatients }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to fetch patients', patients: [] }
        }
    }

    const fetchPatientReports = async (patientId) => {
        try {
            const response = await apiClient.get(`/api/lab/patients/${patientId}/reports`)
            const reports = response?.data?.reports || []
            return { success: true, reports }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to fetch reports', reports: [] }
        }
    }

    const createPatient = async (payload) => {
        try {
            const response = await apiClient.post('/api/patients', payload)
            const patient = response?.data?.patient
            if (patient) {
                setPatients((current) => [patient, ...current])
            }
            return { success: true, patient }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to create patient' }
        }
    }

    const fetchMyAppointments = async () => {
        try {
            const response = await apiClient.get('/api/appointments/mine')
            const nextAppointments = response?.data?.appointments || []
            setAppointments(nextAppointments)
            return { success: true, appointments: nextAppointments }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to fetch appointments', appointments: [] }
        }
    }

    const bookAppointment = async (payload) => {
        try {
            const response = await apiClient.post('/api/appointments', payload)
            const appointment = response?.data?.appointment
            if (appointment) {
                setAppointments((current) => [appointment, ...current])
            }
            return { success: true, appointment, message: response?.data?.message || 'Appointment created successfully' }
        } catch (error) {
            return { success: false, message: error?.response?.data?.message || 'Failed to book appointment' }
        }
    }

    useEffect(() => {
        fetchDoctors()
    }, [])

    useEffect(() => {
        validateSession().finally(() => setSessionChecked(true))

        const onFocus = () => {
            validateSession()
        }

        window.addEventListener('focus', onFocus)
        return () => window.removeEventListener('focus', onFocus)
    }, [])

    useEffect(() => {
        if (!token) return
        getUserData()
        fetchMyPatients()
        fetchMyAppointments()
    }, [token])

    const value = {
        doctors,
        loading,
        currencySymbol,
        token,
        backendUrl,
        userData,
        appointments,
        patients,
        sessionChecked,
        registerUser,
        loginUser,
        logout,
        getUserData,
        updateUserData,
        fetchDoctors,
        fetchDoctorGigs,
        fetchMyAppointments,
        fetchMyPatients,
        fetchPatientReports,
        createPatient,
        bookAppointment,
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider