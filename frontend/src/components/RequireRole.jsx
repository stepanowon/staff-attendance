import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'

export default function RequireRole({ role }) {
  const currentRole = useAuthStore((s) => s.role)
  if (currentRole !== role) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
