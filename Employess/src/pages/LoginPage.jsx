import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const LoginPage = () => {
  const { login, isAuthenticated, loading } = useAuth()
  const [form, setForm] = useState({ login: '', password: '' })
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to='/' replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const result = await login(form)
    if (!result.success) {
      setError(result.message)
    }
  }

  return (
    <div className='auth-page'>
      <form className='auth-card' onSubmit={handleSubmit}>
        <h1>Employee Login</h1>
        <p className='muted'>Use employee ID or email and your password.</p>

        <label>Employee ID / Email</label>
        <input
          value={form.login}
          onChange={(e) => setForm((s) => ({ ...s, login: e.target.value }))}
          required
        />

        <label>Password</label>
        <input
          type='password'
          value={form.password}
          onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
          required
        />

        {error ? <p className='error'>{error}</p> : null}
        <button type='submit' disabled={loading}>{loading ? 'Please wait...' : 'Login'}</button>
      </form>
    </div>
  )
}

export default LoginPage