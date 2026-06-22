import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/Context.jsx'
import { assets } from '../assets/assets.js'

const Patients = () => {
  const { patients, fetchMyPatients, createPatient } = useContext(AppContext)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', dob: '', gender: 'male', relation: 'myself', relationType: '' })
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchMyPatients()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((s) => ({ ...s, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)
    try {
      const payload = { ...form }
      if (payload.relation !== 'other') delete payload.relationType
      const res = await createPatient(payload)
      if (res.success) {
        setMessage('Patient created')
        setForm({ name: '', email: '', phone: '', dob: '', gender: 'male', relation: 'myself', relationType: '' })
        await fetchMyPatients()
      } else {
        setMessage(res.message || 'Failed to create patient')
      }
    } catch (err) {
      setMessage('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='py-8'>
      <h2 className='text-2xl font-semibold mb-4'>Patients</h2>
      {message && <div className='mb-4 text-sm text-green-700'>{message}</div>}

      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <div className='md:col-span-1 bg-white p-4 rounded shadow'>
          <h3 className='font-medium mb-3'>Add Patient</h3>
          <form onSubmit={handleSubmit} className='space-y-3'>
            <input name='name' value={form.name} onChange={handleChange} placeholder='Name' className='w-full p-2 border rounded' />
            <input name='email' value={form.email} onChange={handleChange} placeholder='Email' className='w-full p-2 border rounded' />
            <input name='phone' value={form.phone} onChange={handleChange} placeholder='Phone' className='w-full p-2 border rounded' />
            <input name='dob' type='date' value={form.dob} onChange={handleChange} className='w-full p-2 border rounded' />
            <select name='gender' value={form.gender} onChange={handleChange} className='w-full p-2 border rounded'>
              <option value='male'>Male</option>
              <option value='female'>Female</option>
              <option value='other'>Other</option>
            </select>
            <select name='relation' value={form.relation} onChange={handleChange} className='w-full p-2 border rounded'>
              <option value='myself'>Myself</option>
              <option value='child'>Child</option>
              <option value='spouse'>Spouse</option>
              <option value='other'>Other</option>
            </select>
            {form.relation === 'other' && (
              <input name='relationType' value={form.relationType} onChange={handleChange} placeholder='Relation type' className='w-full p-2 border rounded' />
            )}

            <button type='submit' disabled={loading} className='w-full bg-blue-600 text-white p-2 rounded'>
              {loading ? 'Saving...' : 'Add Patient'}
            </button>
          </form>
        </div>

        <div className='md:col-span-2 bg-white p-4 rounded shadow'>
          <h3 className='font-medium mb-3'>Registered Patients</h3>
          {(!patients || patients.length === 0) ? (
            <p className='text-sm text-gray-500'>No patients found. Add one using the form.</p>
          ) : (
            <div className='space-y-3'>
              {patients.map((p) => (
                <div key={p._id || p.id} className='flex items-center gap-4 p-3 border rounded'>
                  <img src={assets.profile_pic} alt='' className='w-12 h-12 rounded-full bg-gray-100' />
                  <div>
                    <div className='font-medium'>{p.name}</div>
                    <div className='text-sm text-gray-500'>{p.email || p.phone || ''}</div>
                    <div className='text-sm text-gray-400'>{p.relation || ''}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Patients
