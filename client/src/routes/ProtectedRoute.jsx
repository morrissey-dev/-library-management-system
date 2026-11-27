import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ children, role }) {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return <p>Checking authentication...</p>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === 'LIBRARIAN' ? '/librarian' : '/dashboard'}
        replace
      />
    )
  }

  return children
}

export default ProtectedRoute
