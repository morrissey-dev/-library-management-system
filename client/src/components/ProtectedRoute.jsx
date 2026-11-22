import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem('access_token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (!token || !user) {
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
