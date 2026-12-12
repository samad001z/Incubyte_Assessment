import { canCancel } from '../lib/rules';
import { price } from './EventTicket';

export type BookingInfo = {
  id: number;
  tickets: number;
  totalPrice: number;
  status: string;
  event: { name: string; venue: string; date: string };
};

export function BookingTicket({ booking }: { booking: BookingInfo }) {
  return (
    <article>
      <h2>{booking.event.name}</h2>
      <p>
        {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
      </p>
      <p>{price.format(booking.totalPrice)}</p>
      <p>Booking {booking.id}</p>
      {canCancel(booking) ? (
        <button type="button">Cancel booking</button>
      ) : (
        <p>{booking.status === 'CANCELLED' ? 'Cancelled' : 'Event started'}</p>
      )}
    </article>
  );
}
