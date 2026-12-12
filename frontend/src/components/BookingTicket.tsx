import { canCancel } from '../lib/rules';

export type BookingInfo = {
  id: number;
  tickets: number;
  totalPrice: number;
  status: string;
  event: { name: string; venue: string; date: string };
};

export function BookingTicket({ booking }: { booking: BookingInfo }) {
  if (canCancel(booking)) return <button type="button">Cancel booking</button>;

  return <p>{booking.status === 'CANCELLED' ? 'Cancelled' : 'Event started'}</p>;
}
