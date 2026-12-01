import { useEffect, useState } from 'react'
import api from '../api.js'

function formatDate(value) {
  return new Date(value).toLocaleDateString()
}

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadBookings() {
      try {
        const response = await api.get('/bookings/my')
        setBookings(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load your bookings.',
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
        <h1>My Bookings</h1>
        <p>View the library spaces you have booked.</p>
      </section>

      {loading && <p>Loading your bookings...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p>You have not made any bookings yet.</p>
      )}

      {!loading && bookings.length > 0 && (
        <section className="bookings-list">
          {bookings.map((booking) => (
            <article className="booking-card" key={booking.id}>
              <h2>{booking.space?.name || 'Library Space'}</h2>

              <p>
                <strong>Date:</strong> {formatDate(booking.date)}
              </p>

              <p>
                <strong>Start:</strong> {booking.startTime}
              </p>

              <p>
                <strong>End:</strong> {booking.endTime}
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

export default MyBookings
