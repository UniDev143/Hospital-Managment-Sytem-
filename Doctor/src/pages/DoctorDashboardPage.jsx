import AppShell from '../components/layout/AppShell.jsx'
import DoctorSidebar from '../components/dashboard/DoctorSidebar.jsx'
import DoctorTopbar from '../components/dashboard/DoctorTopbar.jsx'
import StatsGrid from '../components/dashboard/StatsGrid.jsx'
import BriefingCard from '../components/dashboard/BriefingCard.jsx'
import ScheduleBoard from '../components/dashboard/ScheduleBoard.jsx'
import { ClinicalToolsPanel, DistributionPanel, UpdatesPanel } from '../components/dashboard/RightPanel.jsx'
import { useDoctorApp } from '../context/DoctorAppContext.jsx'

export default function DoctorDashboardPage() {
  const {
    doctor,
    sidebarItems,
    dashboardStats,
    scheduleItems,
    clinicalTools,
    patientDistribution,
    recentUpdates,
    logout,
  } = useDoctorApp()

  return (
    <AppShell
      sidebar={<DoctorSidebar items={sidebarItems} onLogout={logout} />}
      header={<DoctorTopbar doctor={doctor} onLogout={logout} />}
    >
      <div className="space-y-2 px-2 py-2 lg:px-1 lg:py-1">
        <div className="grid gap-1 xl:grid-cols-[1fr_0.8fr]">
          <StatsGrid items={dashboardStats} />
          <BriefingCard appointmentsToday={dashboardStats[0]?.value || 0} newPatients={4} />
        </div>

        <div className="grid gap-1 xl:grid-cols-[1.6fr_0.9fr]">
          <ScheduleBoard items={scheduleItems} />

          <aside className="space-y-6">
            <ClinicalToolsPanel items={clinicalTools} />
            <DistributionPanel items={patientDistribution} />
            <UpdatesPanel items={recentUpdates} />
          </aside>
        </div>
      </div>
    </AppShell>
  )
}