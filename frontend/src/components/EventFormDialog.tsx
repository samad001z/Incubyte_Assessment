import { type FormEvent, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { Field } from './Field';

/** The next minute in local time, in the format date inputs use. */
function earliestStart() {
  const now = new Date();
  return new Date(now.getTime() + (1 - now.getTimezoneOffset()) * 60_000).toISOString().slice(0, 16);
}

type EventFormDialogProps = { onSaved: () => void; onClose: () => void };

export function EventFormDialog({ onSaved, onClose }: EventFormDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setPending(true);
    try {
      await api('/events', {
        method: 'POST',
        body: {
          ...details,
          date: new Date(details.date as string).toISOString(),
          ticketPrice: Number(details.ticketPrice),
          seatsAvailable: Number(details.seatsAvailable),
        },
      });
      onSaved();
      dialog.current!.close();
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="event-form-title" onClose={onClose}>
      <h2 id="event-form-title">Add an event</h2>
      <form onSubmit={handleSubmit}>
        <Field label="Name" name="name" required />
        <Field label="Event code" name="eventCode" required />
        <Field label="Venue" name="venue" required />
        <Field label="Category" name="category" required />
        <Field label="Date and time" name="date" type="datetime-local" min={earliestStart()} required />
        <Field label="Ticket price" name="ticketPrice" type="number" min="0" step="0.01" required />
        <Field label="Seats" name="seatsAvailable" type="number" min="1" required />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={pending}>
          {pending ? 'Saving' : 'Save event'}
        </button>
      </form>
    </dialog>
  );
}
