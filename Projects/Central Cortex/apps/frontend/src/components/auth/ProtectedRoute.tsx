import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'

export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!user) return <Navigate to="/login" replace />

  if (user.forcePasswordChange && location.pathname !== '/force-password-change') {
    return <Navigate to="/force-password-change" replace />
  }

  return <Outlet />
}
