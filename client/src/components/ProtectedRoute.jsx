import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth()
  const location = useLocation()

  // Redirect unauthenticated users to login.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Redirect authenticated users who lack the required role.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
