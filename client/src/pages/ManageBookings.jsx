
import { useEffect, useState } from 'react'
import api from '../api'

function ManageBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadBookings() {
      try {
        const response = await api.get('/admin/bookings')

        if (active) setBookings(response.data)
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load booking records.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadBookings()

    return () => {
      active = false
    }
  }, [])

  if (loading) return <main className="page-container">Loading bookings...</main>

  return (
    <main className="page-container">
      <h1>Space Booking Management</h1>

      {error && <p className="error-message">{error}</p>}

      <p>Total bookings: {bookings.length}</p>

      <div className="dashboard-table-wrapper">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Patron</th>
              <th>Email</th>
              <th>Space</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map(booking => (
              <tr key={booking.id}>
                <td>{booking.user?.name}</td>
                <td>{booking.user?.email}</td>
                <td>{booking.space?.name}</td>
                <td>{new Date(booking.date).toLocaleDateString()}</td>
                <td>{booking.startTime} – {booking.endTime}</td>
                <td>{booking.status}</td>
              </tr>
            ))}

            {bookings.length === 0 && (
              <tr>
                <td colSpan="6">No bookings available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  )
}

export default ManageBookings
