export const sidebarItems = [
  { label: 'Dashboard', icon: '▣', path: '/' },
  { label: 'Chats', icon: '✉', path: '/chats' },
  { label: 'Create Appointment Gig', icon: '✚', path: '/gigs/create' },
  { label: 'Appointments', icon: '◷', path: '/appointments' },
  { label: 'Patients', icon: '◉', path: '/patients' },
  { label: 'Schedules', icon: '▤', path: '/schedules' },
  { label: 'Settings', icon: '⚙', path: '/settings' },
]

export const quickActions = [
  { title: 'New Prescription', description: 'Create treatment notes for a patient' },
  { title: 'Issue Referral', description: 'Send the patient to a specialist' },
  { title: 'Order Lab Work', description: 'Request tests and diagnostics' },
]

export const dashboardStats = [
  { label: 'Total Appointments', value: '12', meta: '2 Today' },
  { label: 'Pending Reports', value: '05', meta: 'Urgent' },
  { label: 'Next Patient', value: 'Alex Johnson', meta: '09:20 AM' },
  { label: 'Queue Status', value: 'On Time', meta: 'Stable flow' },
]

export const scheduleItems = [
  {
    id: 1,
    patient: 'Alex Johnson',
    time: '09:20 AM',
    type: 'Annual Cardiovascular Checkup',
    status: 'In Progress',
    accent: 'bg-sky-500',
  },
  {
    id: 2,
    patient: 'Sarah Miller',
    time: '10:15 AM',
    type: 'Follow-up',
    status: 'Waiting Room',
    accent: 'bg-cyan-500',
  },
  {
    id: 3,
    patient: 'Robert Brown',
    time: '08:45 AM',
    type: 'Physiotherapy Consultation',
    status: 'Completed',
    accent: 'bg-slate-500',
  },
]

export const clinicalTools = [
  { title: 'New Prescription', description: 'Create treatment notes and prescriptions' },
  { title: 'Issue Referral', description: 'Send referral letter instantly' },
  { title: 'Order Lab Work', description: 'Request diagnostic workups' },
]

export const patientDistribution = [
  { label: 'Returning', value: '68%' },
  { label: 'New Patients', value: '32%' },
]

export const recentUpdates = [
  { text: 'Nurse Amy updated visit for Sara Lee.' },
  { text: 'Lab report received for Emily Davis.' },
]

export const authHighlights = [
  'One portal for appointments, reports, and patient care.',
  'Built with reusable components and shared state.',
  'Optimized for doctor workflow and quick daily actions.',
]

export const defaultDoctor = {
  name: 'Dr. Jenkins',
  specialty: 'Cardiology',
  email: 'dr.jenkins@vitalcore.com',
  initials: 'DJ',
}