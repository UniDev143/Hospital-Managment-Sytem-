import { useAuth } from '../context/AuthContext'

const UnauthorizedPage = () => {
  const { staffUser } = useAuth()
  return (
    <section>
      <h1>Access denied</h1>
      <p className='muted'>This area is for employee roles only.</p>
      <p className='muted'>Current role: {staffUser?.role || 'unknown'}</p>
    </section>
  )
}

export default UnauthorizedPage