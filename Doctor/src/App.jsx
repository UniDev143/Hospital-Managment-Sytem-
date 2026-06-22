import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DoctorAppProvider } from './context/DoctorAppContext.jsx'
import DoctorAuthPage from './pages/DoctorAuthPage.jsx'
import DoctorAppointmentsPage from './pages/DoctorAppointmentsPage.jsx'
import DoctorDashboardPage from './pages/DoctorDashboardPage.jsx'
import DoctorCreateGigPage from './pages/DoctorCreateGigPage.jsx'
import DoctorChatsPage from './pages/DoctorChatsPage.jsx'
import DoctorRouteGuard from './components/routing/DoctorRouteGuard.jsx'

function App() {
  return (
    <BrowserRouter>
      <DoctorAppProvider>
        <div className="min-h-screen text-slate-900">
          <Routes>
            <Route path="/" element={<DoctorRouteGuard><DoctorDashboardPage /></DoctorRouteGuard>} />
            <Route path="/appointments" element={<DoctorRouteGuard><DoctorAppointmentsPage /></DoctorRouteGuard>} />
            <Route path="/chats" element={<DoctorRouteGuard><DoctorChatsPage /></DoctorRouteGuard>} />
            <Route path="/gigs/create" element={<DoctorRouteGuard><DoctorCreateGigPage /></DoctorRouteGuard>} />
            <Route path="/login" element={<DoctorAuthPage initialMode="login" />} />
            <Route path="/signup" element={<DoctorAuthPage initialMode="signup" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </DoctorAppProvider>
    </BrowserRouter>
  )
}

export default App