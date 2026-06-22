import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import emsApi from '../lib/emsApi'

const MyAttendancePage = () => {
  const { staffUser } = useAuth()
  const [items, setItems] = useState([])

  useEffect(() => {
    const load = async () => {
      if (!staffUser?._id) return
      const data = await emsApi.list('attendances', { staffUserId: staffUser._id })
      setItems(data?.attendances || [])
    }
    load()
  }, [staffUser?._id])

  return (
    <section>
      <h1>My Attendance</h1>
      <div className='table-wrap'>
        <table>
          <thead>
            <tr><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Hours</th></tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row._id}>
                <td>{new Date(row.date).toLocaleDateString()}</td>
                <td>{row.status}</td>
                <td>{row.checkIn?.time ? new Date(row.checkIn.time).toLocaleTimeString() : '-'}</td>
                <td>{row.checkOut?.time ? new Date(row.checkOut.time).toLocaleTimeString() : '-'}</td>
                <td>{row.hoursWorked ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default MyAttendancePage