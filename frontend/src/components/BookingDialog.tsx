import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { type EventInfo, price } from './EventTicket';

type Booking = { id: number; tickets: number; totalPrice: number };
type BookingDialogProps = { event: EventInfo; onBooked: () => void };

export function BookingDialog({ event, onBooked }: BookingDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tickets, setTickets] = useState(1);
  const [booking, setBooking] = useState<Booking>();

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function confirm() {
    setBooking(await api<Booking>(`/events/${event.id}/book`, { method: 'POST', body: { tickets } }));
    onBooked();
  }

  if (booking) {
    return (
      <dialog ref={dialog}>
        <h2>You&rsquo;re booked</h2>
        <p>Booking {booking.id}</p>
        <p>
          {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
        </p>
        <p>{price.format(booking.totalPrice)}</p>
      </dialog>
    );
  }

  return (
    <dialog ref={dialog}>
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
      <button type="button" onClick={confirm}>
        Confirm booking
      </button>
    </dialog>
  );
}
