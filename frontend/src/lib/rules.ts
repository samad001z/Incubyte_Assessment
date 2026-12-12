export function canBook(event: { date: string; seatsAvailable: number }) {
  return event.seatsAvailable > 0 && new Date(event.date) > new Date();
}

export function canCancel(booking: { status: string; event: { date: string } }) {
  return booking.status === 'CONFIRMED' && new Date(booking.event.date) > new Date();
}
