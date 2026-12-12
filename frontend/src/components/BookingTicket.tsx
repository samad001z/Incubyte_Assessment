import { useState } from 'react';
import { api } from '../lib/api';
import { canCancel } from '../lib/rules';
import { price } from './EventTicket';

export type BookingInfo = {
  id: number;
  tickets: number;
  totalPrice: number;
  status: string;
  event: { name: string; venue: string; date: string };
};

type BookingTicketProps = { booking: BookingInfo; onCancelled: () => void };

export function BookingTicket({ booking, onCancelled }: BookingTicketProps) {
  return (
    <article>
      <h2>{booking.event.name}</h2>
      <p>
        {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
      </p>
      <p>{price.format(booking.totalPrice)}</p>
      <p>Booking {booking.id}</p>
      {canCancel(booking) ? (
        <CancelControls bookingId={booking.id} onCancelled={onCancelled} />
      ) : (
        <p>{booking.status === 'CANCELLED' ? 'Cancelled' : 'Event started'}</p>
      )}
    </article>
  );
}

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
      <button type="button" autoFocus={step === 'kept'} onClick={() => setStep('asking')}>
        Cancel booking
      </button>
    );
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <button type="button" autoFocus disabled={pending} onClick={() => setStep('kept')}>
        Keep it
      </button>
      <button type="button" disabled={pending} onClick={cancel}>
        {pending ? 'Cancelling' : 'Yes, cancel'}
      </button>
    </>
  );
}
