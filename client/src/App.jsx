import { Routes, Route, Link, Navigate } from 'react-router-dom'
import HomePage from './pages/Homepage.jsx'
import BookDetail from './pages/BookDetail.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import PatronDashboard from './pages/PatronDashboard.jsx'
import LibrarianDashboard from './pages/LibrarianDashboard.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import './App.css'

function App() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  return (
    <>
      <nav className="main-navigation">
        <Link to="/" className="nav-brand">
          Library Management System
        </Link>

        <div>
          <Link to="/">Catalog</Link>

          {user ? (
            <>
              <Link to={user.role === 'LIBRARIAN' ? '/librarian' : '/dashboard'}>
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="PATRON">
              <PatronDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/librarian"
          element={
            <ProtectedRoute role="LIBRARIAN">
              <LibrarianDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
