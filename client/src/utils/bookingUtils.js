export function isValidBookingTime(startTime, endTime) {
  return Boolean(startTime && endTime && startTime < endTime)
}

export function formatBookingDate(date) {
  return new Date(date).toLocaleDateString()
}


export function getBookingDuration(startTime, endTime) {
  if (!isValidBookingTime(startTime, endTime)) return 0

  const [startHour, startMinute] = startTime.split(':').map(Number)
  const [endHour, endMinute] = endTime.split(':').map(Number)

  return (
    (endHour * 60 + endMinute) -
    (startHour * 60 + startMinute)
  )
}
