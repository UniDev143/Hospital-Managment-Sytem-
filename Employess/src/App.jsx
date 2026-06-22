import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import MyAttendancePage from './pages/MyAttendancePage'
import MyShiftsPage from './pages/MyShiftsPage'
import MyPayrollPage from './pages/MyPayrollPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import { EMPLOYEE_ALLOWED_ROLES } from './lib/roles'

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/login' element={<LoginPage />} />
          <Route
            path='/unauthorized'
            element={
              <ProtectedRoute>
                <UnauthorizedPage />
              </ProtectedRoute>
            }
          />
          <Route
            path='/'
            element={
              <ProtectedRoute allowedRoles={EMPLOYEE_ALLOWED_ROLES}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path='attendance' element={<MyAttendancePage />} />
            <Route path='shifts' element={<MyShiftsPage />} />
            <Route path='payroll' element={<MyPayrollPage />} />
          </Route>
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
