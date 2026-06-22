import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { EMPLOYEE_ALLOWED_ROLES, hasAllowedRole } from '../lib/roles'

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')

const menu = [
  { to: '/', label: 'Dashboard', roles: EMPLOYEE_ALLOWED_ROLES },
  { to: '/attendance', label: 'My Attendance', roles: EMPLOYEE_ALLOWED_ROLES },
  { to: '/shifts', label: 'My Shifts', roles: EMPLOYEE_ALLOWED_ROLES },
  { to: '/payroll', label: 'My Payroll', roles: EMPLOYEE_ALLOWED_ROLES },
]

const Layout = () => {
  const { staffUser, logout } = useAuth()

  return (
    <div className='shell'>
      <aside className='sidebar'>
        <Link to='/' className='brand'>
          EMS Employee
        </Link>
        <p className='muted'>{staffUser?.name || 'Staff'} • {staffUser?.role || 'employee'}</p>

        <nav className='nav'>
          {menu
            .filter((item) => hasAllowedRole(staffUser?.role, item.roles))
            .map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navClass}>
                {item.label}
              </NavLink>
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

export default Layout