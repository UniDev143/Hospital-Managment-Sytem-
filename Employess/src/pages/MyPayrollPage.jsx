import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import emsApi from '../lib/emsApi'

const MyPayrollPage = () => {
  const { staffUser } = useAuth()
  const [items, setItems] = useState([])

  useEffect(() => {
    const load = async () => {
      if (!staffUser?._id) return
      const data = await emsApi.list('payrollRecords', { staffUserId: staffUser._id })
      setItems(data?.payrollRecords || [])
    }
    load()
  }, [staffUser?._id])

  return (
    <section>
      <h1>My Payroll</h1>
      <div className='table-wrap'>
        <table>
          <thead>
            <tr><th>Month</th><th>Year</th><th>Gross</th><th>Deductions</th><th>Net</th><th>Status</th></tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row._id}>
                <td>{row.month}</td>
                <td>{row.year}</td>
                <td>{row.grossSalary}</td>
                <td>{row.totalDeductions}</td>
                <td>{row.netSalary}</td>
                <td>{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default MyPayrollPage