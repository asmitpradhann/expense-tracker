import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center text-gray-500">Loading...</div>
  )
}

/** Only signed-in users; others go to /login (and come back afterwards). */
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullPageSpinner />
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

/** Only signed-out users (login/register pages); signed-in users go to the dashboard. */
export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <FullPageSpinner />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
