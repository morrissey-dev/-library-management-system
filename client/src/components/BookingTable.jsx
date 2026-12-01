function BookingTable({ bookings }) {
  return (
    <div className="dashboard-table-wrapper">
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>Space</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {bookings.map(booking => (
            <tr key={booking.id}>
              <td>{booking.space?.name}</td>
              <td>{new Date(booking.date).toLocaleDateString()}</td>
              <td>{booking.startTime} – {booking.endTime}</td>
              <td>{booking.status}</td>
            </tr>
          ))}

          {bookings.length === 0 && (
            <tr>
              <td colSpan="4">No bookings found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default BookingTable
