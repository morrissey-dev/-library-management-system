function BookingCard({ booking }) {
  return (
    <article className="stat-card">
      <h3>{booking.space?.name || 'Library Space'}</h3>

      <p>
        Date: {new Date(booking.date).toLocaleDateString()}
      </p>

      <p>
        Time: {booking.startTime} – {booking.endTime}
      </p>

      <p>Status: {booking.status}</p>
    </article>
  )
}

export default BookingCard
