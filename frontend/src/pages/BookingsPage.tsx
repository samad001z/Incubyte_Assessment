import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { type BookingInfo, BookingTicket } from '../components/BookingTicket';
import { api } from '../lib/api';

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingInfo[]>();
  const [error, setError] = useState('');

  function loadBookings() {
    setError('');
    api<BookingInfo[]>('/bookings/me').then(setBookings, (failure: Error) => setError(failure.message));
  }

  useEffect(loadBookings, []);

  if (error) {
    return (
      <>
        <p role="alert">{error}</p>
        <button type="button" onClick={loadBookings}>
          Try again
        </button>
      </>
    );
  }
  if (!bookings) return <p role="status">Loading bookings</p>;
  if (bookings.length === 0) {
    return (
      <>
        <h2>No bookings yet</h2>
        <Link to="/">Find an event</Link>
      </>
    );
  }

  function markCancelled(id: number) {
    setBookings((current) =>
      current?.map((booking) => (booking.id === id ? { ...booking, status: 'CANCELLED' } : booking)),
    );
  }

  return bookings.map((booking) => (
    <BookingTicket key={booking.id} booking={booking} onCancelled={() => markCancelled(booking.id)} />
  ));
}
