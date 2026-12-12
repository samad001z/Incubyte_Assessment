import { useState } from 'react';
import { api } from '../lib/api';
import { canCancel } from '../lib/rules';
import { Barcode } from './Barcode';
import { price, when } from './EventTicket';

export type BookingInfo = {
  id: number;
  tickets: number;
  totalPrice: number;
  status: string;
  event: { name: string; venue: string; date: string };
};

type BookingTicketProps = { booking: BookingInfo; onCancelled: () => void };

export function BookingTicket({ booking, onCancelled }: BookingTicketProps) {
  const cancelled = booking.status === 'CANCELLED';
  const paper = `text-ink transition-[rotate,translate,background-color] duration-500 ease-out motion-reduce:transition-none ${canCancel(booking) ? 'bg-ticket' : 'bg-ticket-spent'}`;

  return (
    <article className="flex flex-col sm:flex-row">
      <div
        className={`ticket-piece-tall flex min-w-0 flex-1 flex-col p-6 [--corner-a:0_100%] [--corner-b:100%_100%] sm:ticket-piece-wide sm:p-7 sm:[--corner-a:100%_0] ${paper} ${cancelled ? 'sm:-rotate-1' : ''}`}
      >
        <h2 className="font-poster text-5xl leading-[0.92] text-balance wrap-anywhere uppercase">
          {booking.event.name}
        </h2>
        <p className="mt-4 font-semibold">{when.format(new Date(booking.event.date))}</p>
        <p className="wrap-anywhere">{booking.event.venue}</p>

        <div className="mt-auto pt-6">
          {canCancel(booking) ? (
            <CancelControls bookingId={booking.id} onCancelled={onCancelled} />
          ) : (
            <p
              className={
                cancelled
                  ? 'w-fit -rotate-4 border-2 border-ink px-3 pt-1 pb-0.5 font-poster text-3xl leading-none uppercase'
                  : 'flex h-11 items-center font-semibold'
              }
            >
              {cancelled ? 'Cancelled' : 'Event started'}
            </p>
          )}
        </div>
      </div>

      <div
        className={`ticket-piece-tall flex origin-top-left flex-col justify-between gap-5 p-6 [--corner-a:0_0] [--corner-b:100%_0] sm:ticket-piece-wide sm:w-52 sm:[--corner-b:0_100%] ${paper} ${cancelled ? 'translate-y-3 rotate-2 sm:translate-x-4 sm:translate-y-0 sm:rotate-4' : ''}`}
      >
        <div className="flex items-baseline justify-between gap-4 text-lg font-bold sm:block">
          <p>
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </p>
          <p>{price.format(booking.totalPrice)}</p>
        </div>
        <div>
          <Barcode code={`MR-${booking.id}`} className="h-8 w-full sm:h-12" />
          <p className="mt-1 text-xs">Booking {booking.id}</p>
        </div>
      </div>
    </article>
  );
}

const inkButton =
  'h-11 border border-ink px-5 font-semibold transition-colors hover:bg-ink/10 focus-visible:outline-ink active:translate-y-px disabled:pointer-events-none disabled:opacity-60';

function CancelControls({ bookingId, onCancelled }: { bookingId: number; onCancelled: () => void }) {
  const [step, setStep] = useState<'idle' | 'asking' | 'kept'>('idle');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function cancel() {
    setError('');
    setPending(true);
    try {
      await api(`/bookings/${bookingId}/cancel`, { method: 'POST' });
      onCancelled();
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  // Focus moves with the buttons, so keyboard users are not dropped back to the top of the page.
  if (step !== 'asking') {
    return (
      <button type="button" autoFocus={step === 'kept'} onClick={() => setStep('asking')} className={inkButton}>
        Cancel booking
      </button>
    );
  }

  return (
    <>
      <p className="mb-3 font-semibold">Cancel this booking? Your seats go back on sale.</p>
      {error && (
        <p role="alert" className="mb-3 font-semibold">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" autoFocus disabled={pending} onClick={() => setStep('kept')} className={inkButton}>
          Keep it
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={cancel}
          className="h-11 bg-velvet px-5 font-semibold text-lamp transition-colors hover:bg-velvet-deep focus-visible:outline-ink active:translate-y-px disabled:pointer-events-none disabled:opacity-80"
        >
          {pending ? 'Cancelling' : 'Yes, cancel'}
        </button>
      </div>
    </>
  );
}
