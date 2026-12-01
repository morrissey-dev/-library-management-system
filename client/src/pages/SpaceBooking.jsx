import { useEffect, useState } from 'react'
import api from '../api'

function SpaceBooking() {
  const [spaces, setSpaces] = useState([])
  const [bookings, setBookings] = useState([])
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadSpaces() {
      try {
        const [spaceResponse, bookingResponse] = await Promise.all([
          api.get('/spaces'),
          api.get('/bookings/my'),
        ])

        if (!active) return

        setSpaces(spaceResponse.data)
        setBookings(bookingResponse.data)
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load booking information.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSpaces()

    return () => {
      active = false
    }
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setMessage('')

    if (formData.startTime >= formData.endTime) {
      setError('End time must be later than start time.')
      return
    }

    try {
      setSubmitting(true)

      await api.post('/bookings', {
        ...formData,
        spaceId: Number(formData.spaceId),
      })

      const response = await api.get('/bookings/my')

      setBookings(response.data)

      setMessage('Your space booking was submitted successfully.')

      setFormData({
        spaceId: '',
        date: '',
        startTime: '',
        endTime: '',
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit your booking.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <main className="page-container">Loading spaces...</main>
  }

  return (
    <main className="page-container">
      <h1>Book a Library Space</h1>
      <p>Choose an available space and your preferred time.</p>

      {error && <p className="error-message" role="alert">{error}</p>}
      {message && <p className="success-message" role="status">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="spaceId">Library Space</label>
        <select
          id="spaceId"
          name="spaceId"
          value={formData.spaceId}
          onChange={handleChange}
          required
        >
          <option value="">Choose a space</option>

          {spaces.map(space => (
            <option key={space.id} value={space.id}>
              {space.name}
            </option>
          ))}
        </select>

        <label htmlFor="date">Booking Date</label>
        <input
          id="date"
          name="date"
          type="date"
          min={new Date().toLocaleDateString('en-CA')}
          value={formData.date}
          onChange={handleChange}
          required
        />

        <label htmlFor="startTime">Start Time</label>
        <input
          id="startTime"
          name="startTime"
          type="time"
          value={formData.startTime}
          onChange={handleChange}
          required
        />

        <label htmlFor="endTime">End Time</label>
        <input
          id="endTime"
          name="endTime"
          type="time"
          value={formData.endTime}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={submitting || spaces.length === 0}>
          {submitting ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>

      <section>
        <h2>My Space Bookings</h2>

        {bookings.length === 0 ? (
          <p>You have not made any bookings yet.</p>
        ) : (
          bookings.map(booking => (
            <article key={booking.id} className="stat-card">
              <h3>{booking.space?.name}</h3>
              <p>Date: {new Date(booking.date).toLocaleDateString()}</p>
              <p>
                Time: {booking.startTime} – {booking.endTime}
              </p>
              <p>Status: {booking.status}</p>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default SpaceBooking
