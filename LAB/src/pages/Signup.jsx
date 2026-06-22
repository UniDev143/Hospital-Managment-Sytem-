import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../lib/apiClient'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    employeeId: '',
    name: '',
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!form.employeeId.trim() || !form.name.trim() || !form.email.trim() || !form.password) {
      setMessage('All fields are required.')
      return
    }

    setLoading(true)
    try {
      await apiClient.post('/api/staff', {
        employeeId: form.employeeId.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: 'lab_technician',
      })

      setMessage('Account created. You can now login.')
      setTimeout(() => navigate('/login'), 800)
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Lab Staff Sign Up</h1>
        <p className="text-sm text-slate-600 mt-1">Create a lab technician account.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm text-slate-600">Employee ID</span>
            <input
              name="employeeId"
              value={form.employeeId}
              onChange={onChange}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              placeholder="e.g. LAB-001"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Full Name</span>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              placeholder="e.g. Aisha Khan"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-600">Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              placeholder="e.g. lab@example.com"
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
              placeholder="At least 6 characters"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-emerald-600 text-white py-2 font-medium disabled:opacity-70"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-slate-700">{message}</p>}

        <p className="mt-5 text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  )
}
