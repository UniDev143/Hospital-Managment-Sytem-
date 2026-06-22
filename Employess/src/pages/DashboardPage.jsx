import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import emsApi from '../lib/emsApi'

const DashboardPage = () => {
  const { staffUser } = useAuth()
  const [summary, setSummary] = useState({ attendances: 0, shifts: 0, payroll: 0 })

  useEffect(() => {
    const load = async () => {
      if (!staffUser?._id) return
      const [att, shifts, payroll] = await Promise.all([
        emsApi.list('attendances', { staffUserId: staffUser._id }),
        emsApi.list('shiftAssignments', { staffUserId: staffUser._id }),
        emsApi.list('payrollRecords', { staffUserId: staffUser._id }),
      ])
      setSummary({
        attendances: att?.count || 0,
        shifts: shifts?.count || 0,
        payroll: payroll?.count || 0,
      })
    }
    load()
  }, [staffUser?._id])

  return (
    <section>
      <h1>Welcome, {staffUser?.name || 'Employee'}</h1>
      <p className='muted'>Track your attendance, shifts, and payroll in one place.</p>
      <div className='cards'>
        <article className='card'><h3>Attendance Records</h3><p>{summary.attendances}</p></article>
        <article className='card'><h3>Shift Assignments</h3><p>{summary.shifts}</p></article>
        <article className='card'><h3>Payroll Entries</h3><p>{summary.payroll}</p></article>
      </div>
    </section>
  )
}

export default DashboardPage