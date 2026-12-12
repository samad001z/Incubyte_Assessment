import { useEffect, useState } from 'react';
import { type BookingInfo, BookingTicket } from '../components/BookingTicket';
import { api } from '../lib/api';

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingInfo[]>();

  useEffect(() => {
    api<BookingInfo[]>('/bookings/me').then(setBookings);
  }, []);

  if (!bookings) return <p role="status">Loading bookings</p>;

  return bookings.map((booking) => <BookingTicket key={booking.id} booking={booking} />);
}
