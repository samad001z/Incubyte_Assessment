import { animate } from 'animejs';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { motionAllowed } from '../lib/motion';
import { Barcode } from './Barcode';
import { type EventInfo, price, when } from './EventTicket';

const stepButton =
  'size-11 border border-rail text-2xl leading-none transition-colors hover:bg-aisle active:translate-y-px disabled:pointer-events-none disabled:opacity-40';

type Booking = { id: number; tickets: number; totalPrice: number };
type BookingDialogProps = { event: EventInfo; onBooked: () => void; onClose: () => void };

export function BookingDialog({ event, onBooked, onClose }: BookingDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const [tickets, setTickets] = useState(1);
  const [booking, setBooking] = useState<Booking>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  // The ticket feeds out of the slot in short pulls, like a box-office printer.
  useLayoutEffect(() => {
    if (!booking || !motionAllowed()) return;
    const print = animate(ticket.current!, {
      y: [
        { from: '-100%', to: '-82%', duration: 130 },
        ...['-60%', '-42%', '-20%', '0%'].map((to) => ({ to, duration: 130, delay: 60 })),
      ],
      ease: 'outQuad',
    });
    return () => void print.revert();
  }, [booking]);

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

  return (
    <dialog
      ref={dialog}
      aria-labelledby="booking-title"
      onClose={onClose}
      className="m-auto w-[min(25rem,calc(100vw-2rem))] bg-transparent text-lamp backdrop:bg-house/90"
    >
      {booking ? (
        <>
          <div className="border border-rail bg-aisle px-6 pt-5 pb-4 text-center">
            <h2 id="booking-title" className="font-poster text-5xl uppercase">
              You&rsquo;re booked
            </h2>
            <div className="mt-4 h-2.5 border-b border-velvet bg-black" />
          </div>
          <div className="-mt-4 overflow-hidden px-9">
            <div
              ref={ticket}
              className="ticket-tall grid grid-rows-[1fr_var(--stub-height)] bg-ticket text-ink"
            >
              <div className="px-5 pt-8 pb-7">
                <p className="font-poster text-5xl leading-[0.92] text-balance wrap-anywhere uppercase">{event.name}</p>
                <p className="mt-5 font-semibold">{when.format(new Date(event.date))}</p>
                <p className="wrap-anywhere">{event.venue}</p>
              </div>
              <div className="grid content-center gap-3 border-t-2 border-dashed border-ink/60 px-5">
                <div className="flex items-baseline justify-between gap-4 text-lg font-bold">
                  <p>
                    {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                  </p>
                  <p>{price.format(booking.totalPrice)}</p>
                </div>
                <Barcode code={`${event.id}-${booking.id}`} className="h-8 w-full" />
                <p className="-mt-2 text-xs">Booking {booking.id}</p>
              </div>
            </div>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => dialog.current!.close()}
            className="mx-auto mt-6 mb-2 block h-11 border border-lamp bg-house px-8 font-semibold transition-colors hover:bg-aisle active:translate-y-px"
          >
            Done
          </button>
        </>
      ) : (
        <div className="border border-rail bg-house p-6 sm:p-8">
          <h2 id="booking-title" className="font-poster text-5xl leading-[0.92] text-balance wrap-anywhere uppercase">
            {event.name}
          </h2>
          <p className="mt-4 font-semibold">{when.format(new Date(event.date))}</p>
          <p className="wrap-anywhere text-dust">{event.venue}</p>

          <div className="mt-8 flex items-center justify-between">
            <label htmlFor="tickets" className="font-medium">
              Tickets
            </label>
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Remove a ticket"
                disabled={tickets === 1}
                onClick={() => setTickets(tickets - 1)}
                className={stepButton}
              >
                −
              </button>
              <output id="tickets" className="w-14 text-center text-2xl font-bold tabular-nums">
                {tickets}
              </output>
              <button
                type="button"
                aria-label="Add a ticket"
                disabled={tickets >= event.seatsAvailable}
                onClick={() => setTickets(tickets + 1)}
                className={stepButton}
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between border-t border-rail/50 pt-5">
            <label htmlFor="total" className="font-medium">
              Total
            </label>
            <output id="total" className="text-2xl font-bold">
              {price.format(event.ticketPrice * tickets)}
            </output>
          </div>

          {/* Space is kept for the message so the buttons do not jump when it appears. */}
          <div className="my-3 min-h-5 text-sm text-red-300">{error && <p role="alert">{error}</p>}</div>

          <button
            type="button"
            disabled={pending}
            onClick={confirm}
            className="h-12 w-full bg-velvet font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px disabled:cursor-wait disabled:bg-aisle disabled:text-dust"
          >
            {pending ? 'Booking' : 'Confirm booking'}
          </button>
          <button
            type="button"
            onClick={() => dialog.current!.close()}
            className="mt-3 h-11 w-full text-dust transition-colors hover:text-lamp"
          >
            Not now
          </button>
        </div>
      )}
    </dialog>
  );
}
