import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AuthLoadingScreen } from './AuthLoadingScreen'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({
  requireProfile = true,
  requireVerification = true,
}: {
  requireProfile?: boolean
  requireVerification?: boolean
}) {
  const { isAuthenticated, profile, authReady, isFullyVerified } = useAuth()
  const location = useLocation()

  if (!authReady) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (requireVerification && !isFullyVerified && location.pathname !== '/verify') {
    return <Navigate to="/verify" replace />
  }

  if (requireProfile && isFullyVerified && !profile?.profileComplete) {
    if (location.pathname === '/profile-setup') {
      return <Outlet />
    }
    return <Navigate to="/profile-setup" replace />
  }

  if (requireProfile && profile?.profileComplete && location.pathname === '/profile-setup') {
    return <Navigate to="/app/dashboard" replace />
  }

  return <Outlet />
}

export function PublicOnlyRoute() {
  const { isAuthenticated, profile, authReady, isFullyVerified } = useAuth()

  if (!authReady) {
    return <AuthLoadingScreen />
  }

  if (isAuthenticated) {
    if (!isFullyVerified) {
      return <Navigate to="/verify" replace />
    }
    return (
      <Navigate
        to={profile?.profileComplete ? '/app/dashboard' : '/profile-setup'}
        replace
      />
    )
  }
  return <Outlet />
}
