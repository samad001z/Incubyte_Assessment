export function canBook(event: { date: string; seatsAvailable: number }) {
  return event.seatsAvailable > 0 && new Date(event.date) > new Date();
}
