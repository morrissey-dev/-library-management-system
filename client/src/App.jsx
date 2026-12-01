import { Routes, Route, Link, Navigate } from 'react-router-dom'
import HomePage from './pages/Homepage.jsx'
import BookDetail from './pages/BookDetail.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import PatronDashboard from './pages/PatronDashboard.jsx'
import LibrarianDashboard from './pages/LibrarianDashboard.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { useAuth } from './hooks/useAuth.js'
import ReadingList from './pages/ReadingList.jsx'
import SpaceBooking from './pages/SpaceBooking.jsx'
import MyBookings from './pages/MyBookings.jsx'
import ManageBookings from './pages/ManageBookings.jsx'
import './App.css'

function App() {
  const { user, loading, logout } = useAuth()

  return (
    <>
      <nav className="main-navigation">
        <Link to="/" className="nav-brand">
          Library Management System
        </Link>

        <div>
          <Link to="/">Catalog</Link>
          <Link to="/reading-list">My Reading List</Link>

          {!loading && (
            user ? (
              <>
                {user.role === 'PATRON' && (
                  <>
                    <Link to="/space-booking">Book a Space</Link>
                    <Link to="/my-bookings">My Bookings</Link>
                  </>
                )}

                <Link to={
                  user.role === 'LIBRARIAN'
                    ? '/librarian'
                    : '/dashboard'
                }>
                  Dashboard
                </Link>

                {user.role === 'LIBRARIAN' && (
                  <Link to="/manage-bookings">Manage Bookings</Link>
                )}

                <button onClick={logout}>Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            )
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/reading-list" element={<ReadingList />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/space-booking"
          element={
            <ProtectedRoute role="PATRON">
              <SpaceBooking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute role="PATRON">
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-bookings"
          element={
            <ProtectedRoute role="LIBRARIAN">
              <ManageBookings />
            </ProtectedRoute>
          }
        />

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
