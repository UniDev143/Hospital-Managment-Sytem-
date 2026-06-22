import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ADMIN_ALLOWED_ROLES, hasAllowedRole } from '../lib/roles'

const routes = [
  { to: '/staff-accounts/new', label: 'Create Staff Account', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/departments', label: 'Departments', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/employeeProfiles', label: 'Employee Profiles', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/shifts', label: 'Shifts', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/shiftAssignments', label: 'Shift Assignments', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/attendances', label: 'Attendances', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/salaryStructures', label: 'Salary Structures', roles: ADMIN_ALLOWED_ROLES },
  { to: '/resources/payrollRecords', label: 'Payroll Records', roles: ADMIN_ALLOWED_ROLES },
]

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')

const AdminLayout = () => {
  const { staffUser, logout } = useAuth()

  return (
    <div className='shell'>
      <aside className='sidebar'>
        <Link to='/' className='brand'>EMS Admin</Link>
        <p className='muted'>{staffUser?.name || 'Admin'} • {staffUser?.role || 'staff'}</p>

        <nav className='nav'>
          <NavLink to='/' end className={navClass}>Overview</NavLink>
          {routes.filter((r) => hasAllowedRole(staffUser?.role, r.roles)).map((r) => (
            <NavLink key={r.to} to={r.to} className={navClass}>{r.label}</NavLink>
          ))}
        </nav>

        <button className='danger-btn' onClick={logout}>Logout</button>
      </aside>

      <main className='content'>
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout