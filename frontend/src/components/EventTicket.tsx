import { canBook } from '../lib/rules';

export type EventInfo = {
  id: number;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  date: string;
  ticketPrice: number;
  seatsAvailable: number;
};

export function EventTicket({ event }: { event: EventInfo }) {
  const bookable = canBook(event);
  const blockedReason = event.seatsAvailable > 0 ? 'Started' : 'Sold out';

  return (
    <article>
      <h2>{event.name}</h2>
      <button type="button" disabled={!bookable}>
        {bookable ? 'Book' : blockedReason}
      </button>
    </article>
  );
}
