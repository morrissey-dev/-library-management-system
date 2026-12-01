function BookingForm({
  spaces,
  formData,
  onChange,
  onSubmit,
  submitting,
}) {
  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="spaceId">Choose Space</label>

      <select
        id="spaceId"
        name="spaceId"
        value={formData.spaceId}
        onChange={onChange}
        required
      >
        <option value="">Select a space</option>

        {spaces.map(space => (
          <option key={space.id} value={space.id}>
            {space.name}
          </option>
        ))}
      </select>

      <label htmlFor="bookingDate">Date</label>
      <input
        id="bookingDate"
        type="date"
        name="date"
        value={formData.date}
        onChange={onChange}
        required
      />

      <label htmlFor="bookingStart">Start Time</label>
      <input
        id="bookingStart"
        type="time"
        name="startTime"
        value={formData.startTime}
        onChange={onChange}
        required
      />

      <label htmlFor="bookingEnd">End Time</label>
      <input
        id="bookingEnd"
        type="time"
        name="endTime"
        value={formData.endTime}
        onChange={onChange}
        required
      />

      <button disabled={submitting}>
        {submitting ? 'Booking...' : 'Book Space'}
      </button>
    </form>
  )
}

export default BookingForm
