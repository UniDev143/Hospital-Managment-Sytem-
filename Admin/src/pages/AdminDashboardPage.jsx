import { Link } from 'react-router-dom'

const blocks = [
  { to: '/staff-accounts/new', title: 'Create Staff Account', text: 'Create login ID/password for new employees.' },
  { to: '/resources/departments', title: 'Departments', text: 'Manage structure and department metadata.' },
  { to: '/resources/employeeProfiles', title: 'Employee Profiles', text: 'Maintain employment and role-specific profile data.' },
  { to: '/resources/shifts', title: 'Shifts', text: 'Define reusable shift templates.' },
  { to: '/resources/shiftAssignments', title: 'Shift Assignments', text: 'Assign shift templates to staff members by date.' },
  { to: '/resources/attendances', title: 'Attendances', text: 'Track daily check-in and check-out records.' },
  { to: '/resources/salaryStructures', title: 'Salary Structures', text: 'Configure salary terms and effective windows.' },
  { to: '/resources/payrollRecords', title: 'Payroll Records', text: 'Review monthly payroll calculations and payouts.' },
]

const AdminDashboardPage = () => {
  return (
    <section>
      <h1>EMS Control Panel</h1>
      <p className='muted'>All EMS APIs are mapped to dedicated resource managers.</p>
      <div className='cards'>
        {blocks.map((b) => (
          <Link key={b.to} to={b.to} className='card card-link'>
            <h3>{b.title}</h3>
            <p>{b.text}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default AdminDashboardPage