import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import ResourceManagerPage from './pages/ResourceManagerPage'
import StaffAccountCreatePage from './pages/StaffAccountCreatePage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import { ADMIN_ALLOWED_ROLES } from './lib/roles'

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
              <ProtectedRoute allowedRoles={ADMIN_ALLOWED_ROLES}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path='staff-accounts/new' element={<StaffAccountCreatePage />} />
            <Route path='resources/:resource' element={<ResourceManagerPage />} />
          </Route>
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App