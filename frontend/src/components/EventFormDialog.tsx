import { type FormEvent, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { Field } from './Field';

type EventFormDialogProps = { onSaved: () => void; onClose: () => void };

export function EventFormDialog({ onSaved, onClose }: EventFormDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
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
  }

  return (
    <dialog ref={dialog} aria-labelledby="event-form-title" onClose={onClose}>
      <h2 id="event-form-title">Add an event</h2>
      <form onSubmit={handleSubmit}>
        <Field label="Name" name="name" required />
        <Field label="Event code" name="eventCode" required />
        <Field label="Venue" name="venue" required />
        <Field label="Category" name="category" required />
        <Field label="Date and time" name="date" type="datetime-local" required />
        <Field label="Ticket price" name="ticketPrice" type="number" step="0.01" required />
        <Field label="Seats" name="seatsAvailable" type="number" required />
        <button type="submit">Save event</button>
      </form>
    </dialog>
  );
}
