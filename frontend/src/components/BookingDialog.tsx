import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { type EventInfo, price } from './EventTicket';

type Booking = { id: number; tickets: number; totalPrice: number };
type BookingDialogProps = { event: EventInfo; onBooked: () => void; onClose: () => void };

export function BookingDialog({ event, onBooked, onClose }: BookingDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tickets, setTickets] = useState(1);
  const [booking, setBooking] = useState<Booking>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function confirm() {
    setError('');
    setPending(true);
    try {
      setBooking(await api<Booking>(`/events/${event.id}/book`, { method: 'POST', body: { tickets } }));
      onBooked();
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  if (booking) {
    return (
      <dialog ref={dialog} aria-labelledby="booking-title" onClose={onClose}>
        <h2 id="booking-title">You&rsquo;re booked</h2>
        <p>Booking {booking.id}</p>
        <p>
          {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
        </p>
        <p>{price.format(booking.totalPrice)}</p>
        <button type="button" onClick={() => dialog.current!.close()}>
          Done
        </button>
      </dialog>
    );
  }

  return (
    <dialog ref={dialog} aria-labelledby="booking-title" onClose={onClose}>
      <h2 id="booking-title">{event.name}</h2>
      <label htmlFor="tickets">Tickets</label>
      <button type="button" aria-label="Remove a ticket" disabled={tickets === 1} onClick={() => setTickets(tickets - 1)}>
        −
      </button>
      <output id="tickets">{tickets}</output>
      <button
        type="button"
        aria-label="Add a ticket"
        disabled={tickets >= event.seatsAvailable}
        onClick={() => setTickets(tickets + 1)}
      >
        +
      </button>
      <label htmlFor="total">Total</label>
      <output id="total">{price.format(event.ticketPrice * tickets)}</output>
      {error && <p role="alert">{error}</p>}
      <button type="button" disabled={pending} onClick={confirm}>
        {pending ? 'Booking' : 'Confirm booking'}
      </button>
    </dialog>
  );
}
