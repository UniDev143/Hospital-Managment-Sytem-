import { useEffect } from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell.jsx'
import AuthForm from '../components/auth/AuthForm.jsx'
import { useDoctorApp } from '../context/DoctorAppContext.jsx'

export default function DoctorAuthPage({ initialMode = 'login' }) {
  const navigate = useNavigate()
  const { doctor, mode, setMode, loading, login, signup, authHighlights } = useDoctorApp()
  const [errorMessage, setErrorMessage] = useState('')
  const [infoMessage, setInfoMessage] = useState('')

  useEffect(() => {
    setMode(initialMode)
    setErrorMessage('')
    setInfoMessage('')
  }, [initialMode, setMode])

  useEffect(() => {
    if (doctor) {
      navigate('/', { replace: true })
    }
  }, [doctor, navigate])

  const handleLogin = async (payload) => {
    setErrorMessage('')
    setInfoMessage('')
    try {
      await login(payload)
      navigate('/', { replace: true })
    } catch (error) {
      setErrorMessage(error?.message || 'Login failed')
    }
  }

  const handleSignup = async (payload) => {
    setErrorMessage('')
    setInfoMessage('')
    try {
      const result = await signup(payload)
      if (result?.pendingApproval) {
        setMode('login')
        setInfoMessage(result.message || 'Account created and awaiting admin approval.')
        return
      }
      navigate('/', { replace: true })
    } catch (error) {
      setErrorMessage(error?.message || 'Signup failed')
    }
  }

  return (
    <AuthShell
      title={mode === 'login' ? 'Doctor login for your clinical workspace' : 'Create your doctor account'}
      subtitle={
        mode === 'login'
          ? 'Sign in to view appointments, patients, schedules, billing, and reports from one clean dashboard.'
          : 'Create your account once and get a portal that already feels like a modern clinic desk.'
      }
      highlights={authHighlights}
    >
      <AuthForm
        mode={mode}
        loading={loading}
        onModeChange={setMode}
        onLogin={handleLogin}
        onSignup={handleSignup}
        errorMessage={errorMessage}
        infoMessage={infoMessage}
      />
    </AuthShell>
  )
}