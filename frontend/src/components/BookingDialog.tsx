import { useEffect, useRef, useState } from 'react';
import { type EventInfo, price } from './EventTicket';

export function BookingDialog({ event }: { event: EventInfo }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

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
    </dialog>
  );
}
