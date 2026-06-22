import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../lib/apiClient'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ login: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!form.login.trim() || !form.password) {
      setMessage('Login and password are required.')
      return
    }

    setLoading(true)
    try {
      const response = await apiClient.post('/api/staff/login', {
        login: form.login.trim(),
        password: form.password,
      })

      const staff = response?.data?.staffUser || null
      if (!staff || staff.role !== 'lab_technician') {
        setMessage('Only lab technician accounts can access this portal.')
        return
      }

      localStorage.setItem('lab_staff_session', JSON.stringify({
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
      }))

      navigate('/')
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Lab Portal Login</h1>
        <p className="text-sm text-slate-600 mt-1">Sign in with your staff account.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm text-slate-600">Email or Employee ID</span>
            <input
              name="login"
              value={form.login}
              onChange={onChange}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              placeholder="e.g. LAB-001 or lab@example.com"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              placeholder="Enter your password"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-blue-600 text-white py-2 font-medium disabled:opacity-70"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-red-600">{message}</p>}

        <p className="mt-5 text-sm text-slate-600">
          Need an account?{' '}
          <Link to="/signup" className="text-blue-600 hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  )
}
