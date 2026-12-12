import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { type BookingInfo, BookingTicket } from '../components/BookingTicket';
import { SiteNav } from '../components/SiteNav';
import { api } from '../lib/api';

const redButton =
  'h-11 bg-velvet px-6 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px';

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingInfo[]>();
  const [error, setError] = useState('');

  function loadBookings() {
    setError('');
    api<BookingInfo[]>('/bookings/me').then(setBookings, (failure: Error) => setError(failure.message));
  }

  useEffect(loadBookings, []);

  function markCancelled(id: number) {
    setBookings((current) =>
      current?.map((booking) => (booking.id === id ? { ...booking, status: 'CANCELLED' } : booking)),
    );
  }

  return (
    <main className="pb-20">
      <SiteNav />
      <div className="mx-auto max-w-4xl px-4 sm:px-8">
        <h1 className="pt-10 pb-8 font-poster text-7xl leading-[0.9] uppercase md:pt-14 md:text-9xl">My bookings</h1>
        <BookingList bookings={bookings} error={error} onRetry={loadBookings} onCancelled={markCancelled} />
      </div>
    </main>
  );
}

type BookingListProps = {
  bookings: BookingInfo[] | undefined;
  error: string;
  onRetry: () => void;
  onCancelled: (id: number) => void;
};

function BookingList({ bookings, error, onRetry, onCancelled }: BookingListProps) {
  if (error) {
    return (
      <>
        <p role="alert" className="text-lg text-red-300">
          {error}
        </p>
        <button type="button" onClick={onRetry} className={`mt-6 ${redButton}`}>
          Try again
        </button>
      </>
    );
  }

  if (!bookings) {
    return (
      <div role="status" className="grid gap-6">
        <span className="sr-only">Loading bookings</span>
        {[0, 1].map((stub) => (
          <div key={stub} className="ticket-tall h-80 bg-aisle motion-safe:animate-pulse sm:ticket-wide sm:h-60" />
        ))}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <>
        <h2 className="text-xl font-semibold">No bookings yet</h2>
        <p className="mt-2 text-dust">Tickets you book will be kept here.</p>
        <Link to="/" className={`mt-6 inline-flex items-center ${redButton}`}>
          Find an event
        </Link>
      </>
    );
  }

  return (
    <ul className="grid gap-11 sm:gap-6">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingTicket booking={booking} onCancelled={() => onCancelled(booking.id)} />
        </li>
      ))}
    </ul>
  );
}
