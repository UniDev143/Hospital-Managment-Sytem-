import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import emsApi from '../lib/emsApi'

const MyShiftsPage = () => {
  const { staffUser } = useAuth()
  const [items, setItems] = useState([])

  useEffect(() => {
    const load = async () => {
      if (!staffUser?._id) return
      const data = await emsApi.list('shiftAssignments', { staffUserId: staffUser._id })
      setItems(data?.shiftAssignments || [])
    }
    load()
  }, [staffUser?._id])

  return (
    <section>
      <h1>My Shift Assignments</h1>
      <div className='table-wrap'>
        <table>
          <thead>
            <tr><th>Date</th><th>Shift</th><th>Department</th><th>Status</th></tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row._id}>
                <td>{new Date(row.date).toLocaleDateString()}</td>
                <td>{row.shiftId?.name || '-'}</td>
                <td>{row.departmentId?.name || '-'}</td>
                <td>{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default MyShiftsPage