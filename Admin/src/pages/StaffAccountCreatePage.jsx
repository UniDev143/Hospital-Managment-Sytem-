import { useState } from 'react'
import apiClient from '../lib/apiClient'

const initialState = {
  employeeId: '',
  name: '',
  email: '',
  role: 'nurse',
  phone: '',
  password: '',
  doctorSpecialization: '',
  doctorLicenseNumber: '',
  doctorExperienceYears: 0,
  doctorQualifications: '',
}

const StaffAccountCreatePage = () => {
  const [form, setForm] = useState(initialState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null)

  const onChange = (key, value) => {
    setForm((s) => ({ ...s, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setCreated(null)

    try {
      const payload = {
        employeeId: form.employeeId.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        phone: form.phone.trim() || undefined,
        password: form.password,
      }

      if (form.role === 'doctor') {
        payload.doctorProfile = {
          specialization: form.doctorSpecialization.trim(),
          licenseNumber: form.doctorLicenseNumber.trim(),
          experienceYears: Number(form.doctorExperienceYears) || 0,
          qualifications: form.doctorQualifications
            .split(',')
            .map((q) => q.trim())
            .filter(Boolean),
        }
      }

      const { data } = await apiClient.post('/api/staff/admin/create', payload)
      setCreated(data?.staffUser || null)
      setForm(initialState)
    } catch (e2) {
      const apiErrors = e2?.response?.data?.errors
      if (Array.isArray(apiErrors) && apiErrors.length) {
        setError(apiErrors.map((er) => er.msg).join(', '))
      } else {
        setError(e2?.response?.data?.message || 'Failed to create staff account')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1>Create Staff Login Account</h1>
      <p className='muted'>Create employee login ID/password. Accounts created here are verified and can login immediately.</p>

      {error ? <p className='error'>{error}</p> : null}
      {created ? (
        <div className='panel' style={{ marginBottom: 12 }}>
          <h3>Account Created</h3>
          <p><strong>ID:</strong> {created.employeeId}</p>
          <p><strong>Name:</strong> {created.name}</p>
          <p><strong>Email:</strong> {created.email}</p>
          <p><strong>Role:</strong> {created.role}</p>
          <p><strong>Status:</strong> {created.status}</p>
        </div>
      ) : null}

      <div className='panel'>
        <form className='panel-form' onSubmit={handleSubmit}>
          <label>Employee ID</label>
          <input value={form.employeeId} onChange={(e) => onChange('employeeId', e.target.value)} required />

          <label>Full Name</label>
          <input value={form.name} onChange={(e) => onChange('name', e.target.value)} required />

          <label>Email</label>
          <input type='email' value={form.email} onChange={(e) => onChange('email', e.target.value)} required />

          <label>Role</label>
          <select value={form.role} onChange={(e) => onChange('role', e.target.value)}>
            <option value='nurse'>nurse</option>
            <option value='doctor'>doctor</option>
            <option value='receptionist'>receptionist</option>
            <option value='pharmacist'>pharmacist</option>
            <option value='lab_technician'>lab_technician</option>
            <option value='admin'>admin</option>
          </select>

          {form.role === 'doctor' ? (
            <>
              <label>Doctor Specialization</label>
              <input
                value={form.doctorSpecialization}
                onChange={(e) => onChange('doctorSpecialization', e.target.value)}
                required
              />

              <label>Doctor License Number</label>
              <input
                value={form.doctorLicenseNumber}
                onChange={(e) => onChange('doctorLicenseNumber', e.target.value)}
                required
              />

              <label>Experience Years</label>
              <input
                type='number'
                min={0}
                value={form.doctorExperienceYears}
                onChange={(e) => onChange('doctorExperienceYears', e.target.value)}
              />

              <label>Qualifications (comma separated)</label>
              <input
                value={form.doctorQualifications}
                onChange={(e) => onChange('doctorQualifications', e.target.value)}
                placeholder='MBBS, FCPS'
              />
            </>
          ) : null}

          <label>Phone (optional)</label>
          <input value={form.phone} onChange={(e) => onChange('phone', e.target.value)} />

          <label>Temporary Password</label>
          <input type='password' value={form.password} onChange={(e) => onChange('password', e.target.value)} required minLength={6} />

          <div className='action-row'>
            <button type='submit' disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default StaffAccountCreatePage
