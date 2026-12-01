import { useEffect, useState } from 'react'
import api from '../api.js'

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function SpaceBooking() {
  const [spaces, setSpaces] = useState([])
  const [form, setForm] = useState({
    spaceId: '',
    date: getToday(),
    startTime: '',
    endTime: '',
  })

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    async function loadSpaces() {
      try {
        const response = await api.get('/spaces')
        setSpaces(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load available spaces.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadSpaces()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setError('Please complete all the booking fields.')
      return
    }

    if (form.startTime >= form.endTime) {
      setError('The end time must be later than the start time.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('/bookings', {
        spaceId: Number(form.spaceId),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
      })

      setSuccess('Your booking has been submitted successfully.')
      setForm({
        spaceId: '',
        date: getToday(),
        startTime: '',
        endTime: '',
      })
    } catch (err) {
      const message = err.response?.data?.message
      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Booking failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-container">
      <section className="page-header">
        <h1>Book a Library Space</h1>
        <p>Select a space and choose a date and time for your booking.</p>
      </section>

      <section className="booking-form-container">
        {loading ? (
          <p>Loading available spaces...</p>
        ) : spaces.length === 0 ? (
          <p>No active spaces are currently available.</p>
        ) : (
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="spaceId">Library Space</label>
              <select
                id="spaceId"
                name="spaceId"
                value={form.spaceId}
                onChange={handleChange}
                required
              >
                <option value="">Select a space</option>
                {spaces.map((space) => (
                  <option key={space.id} value={space.id}>
                    {space.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Booking Date</label>
              <input
                id="date"
                name="date"
                type="date"
                min={getToday()}
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="startTime">Start Time</label>
              <input
                id="startTime"
                name="startTime"
                type="time"
                value={form.startTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endTime">End Time</label>
              <input
                id="endTime"
                name="endTime"
                type="time"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </div>

            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}

            <button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Booking'}
            </button>
          </form>
        )}

        {!loading && spaces.length === 0 && error && (
          <p className="error-message">{error}</p>
        )}
      </section>
    </main>
  )
}

export default SpaceBooking
