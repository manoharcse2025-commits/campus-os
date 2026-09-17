import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ requireProfile = true }: { requireProfile?: boolean }) {
  const { isAuthenticated, profile } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (requireProfile && !profile?.profileComplete) {
    return <Navigate to="/profile-setup" replace />
  }

  return <Outlet />
}

export function PublicOnlyRoute() {
  const { isAuthenticated, profile } = useAuth()
  if (isAuthenticated) {
    return (
      <Navigate
        to={profile?.profileComplete ? '/app/dashboard' : '/profile-setup'}
        replace
      />
    )
  }
  return <Outlet />
}
