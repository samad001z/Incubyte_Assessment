import { canBook } from '../lib/rules';
import { Barcode } from './Barcode';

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

export const price = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  trailingZeroDisplay: 'stripIfInteger',
});
export const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function EventTicket({ event, onBook }: { event: EventInfo; onBook: () => void }) {
  const bookable = canBook(event);
  const blockedReason = event.seatsAvailable > 0 ? 'Started' : 'Sold out';

  return (
    <article
      className={`ticket-tall sm:ticket-wide grid h-full grid-rows-[1fr_var(--stub-height)] text-ink sm:grid-cols-[1fr_var(--stub-width)] sm:grid-rows-1 ${bookable ? 'bg-ticket' : 'bg-ticket-spent'}`}
    >
      <div className="m-3 flex min-w-0 flex-col border border-ink/60 p-4 sm:p-5">
        <p className="text-sm font-medium capitalize">{event.category}</p>
        <h2 className="mt-2 mb-6 font-poster text-5xl leading-[0.92] text-balance wrap-anywhere uppercase @3xl:text-7xl">
          {event.name}
        </h2>
        <p className="mt-auto font-semibold">{when.format(new Date(event.date))}</p>
        <p className="wrap-anywhere">{event.venue}</p>
      </div>

      <div className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-3 border-ink/60 p-4 not-sm:border-t-2 not-sm:border-dashed sm:grid-cols-1 sm:content-between sm:border-l-2 sm:border-dashed sm:p-5">
        <div>
          <p className="text-2xl font-bold">{price.format(event.ticketPrice)}</p>
          <p className="text-sm tabular-nums">
            {event.seatsAvailable} {event.seatsAvailable === 1 ? 'seat' : 'seats'} left
          </p>
        </div>
        <div className="min-w-0 not-sm:order-last not-sm:col-span-2">
          <Barcode code={event.eventCode} className="h-7 w-full sm:h-12" />
          <p className="mt-1 truncate text-xs">{event.eventCode}</p>
        </div>
        <button
          type="button"
          disabled={!bookable}
          onClick={onBook}
          className="h-11 bg-velvet px-6 font-semibold text-lamp transition-colors hover:bg-velvet-deep active:translate-y-px disabled:pointer-events-none disabled:border disabled:border-ink disabled:bg-transparent disabled:text-ink"
        >
          {bookable ? 'Book' : blockedReason}
        </button>
      </div>
    </article>
  );
}
