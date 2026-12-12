import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { type BookingInfo, BookingTicket } from '../components/BookingTicket';
import { api } from '../lib/api';

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingInfo[]>();

  useEffect(() => {
    api<BookingInfo[]>('/bookings/me').then(setBookings);
  }, []);

  if (!bookings) return <p role="status">Loading bookings</p>;
  if (bookings.length === 0) {
    return (
      <>
        <h2>No bookings yet</h2>
        <Link to="/">Find an event</Link>
      </>
    );
  }

  return bookings.map((booking) => <BookingTicket key={booking.id} booking={booking} />);
}
