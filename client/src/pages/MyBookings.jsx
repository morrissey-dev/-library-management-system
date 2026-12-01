
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadBookings() {
      try {
        const response = await api.get('/bookings/my')

        if (active) setBookings(response.data)
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to retrieve your bookings.',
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
      <h1>My Space Bookings</h1>

      {error && <p className="error-message">{error}</p>}

      {bookings.length === 0 ? (
        <section>
          <p>You have no space bookings.</p>
          <Link to="/book-space">Book a space</Link>
        </section>
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Space</th>
                <th>Date</th>
                <th>Start</th>
                <th>End</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id}>
                  <td>{booking.space?.name}</td>
                  <td>{new Date(booking.date).toLocaleDateString()}</td>
                  <td>{booking.startTime}</td>
                  <td>{booking.endTime}</td>
                  <td>{booking.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

export default MyBookings
