import { useState } from 'react'

function SpaceBooking() {
  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  const [message, setMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    if (
      formData.startTime >= formData.endTime
    ) {
      setMessage('End time must be later than start time.')
      return
    }

    console.log('Booking details:', formData)

    setMessage('Booking form submitted successfully.')
  }

  return (
    <main className="page-container">
      <h1>Book a Library Space</h1>
      <p>Select a space and choose your preferred booking time.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="space">Select Space</label>
        <select
          id="space"
          name="space"
          value={formData.space}
          onChange={handleChange}
          required
        >
          <option value="">Choose a space</option>
          <option value="Study Room A">Study Room A</option>
          <option value="Study Room B">Study Room B</option>
          <option value="Discussion Room">Discussion Room</option>
        </select>

        <label htmlFor="date">Booking Date</label>
        <input
          id="date"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
          min={new Date().toISOString().split('T')[0]}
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

        <button type="submit">Submit Booking</button>
      </form>

      {message && <p role="status">{message}</p>}
    </main>
  )
}

export default SpaceBooking
