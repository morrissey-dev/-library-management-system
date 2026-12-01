import { useEffect, useState } from 'react'
import api from '../api.js'

function formatDate(value) {
  return new Date(value).toLocaleDateString()
}

function ManageBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadBookings() {
      try {
        const response = await api.get('/admin/bookings')
        setBookings(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load library bookings.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadBookings()
  }, [])

  return (
    <main className="page-container">
      <section className="page-header">
        <h1>Manage Bookings</h1>
        <p>View bookings made by library patrons.</p>
      </section>

      {loading && <p>Loading bookings...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p>There are currently no bookings.</p>
      )}

      {!loading && bookings.length > 0 && (
        <section className="bookings-list">
          {bookings.map((booking) => (
            <article className="booking-card" key={booking.id}>
              <h2>{booking.space?.name || 'Library Space'}</h2>

              <p>
                <strong>Patron:</strong>{' '}
                {booking.user?.name || 'Unknown patron'}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {booking.user?.email || 'Not available'}
              </p>

              <p>
                <strong>Date:</strong> {formatDate(booking.date)}
              </p>

              <p>
                <strong>Time:</strong> {booking.startTime} – {booking.endTime}
              </p>

              <p>
                <strong>Status:</strong> {booking.status}
              </p>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

export default ManageBookings
