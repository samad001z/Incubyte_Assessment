import { type FormEvent, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import type { EventInfo } from './EventTicket';
import { Field } from './Field';

/** Local time in the format date inputs use. */
function toInputValue(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

type EventFormDialogProps = { event?: EventInfo; onSaved: () => void; onClose: () => void };

export function EventFormDialog({ event, onSaved, onClose }: EventFormDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function handleSubmit(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    const details = Object.fromEntries(new FormData(submission.currentTarget));
    setError('');
    setPending(true);
    try {
      await api(event ? `/events/${event.id}` : '/events', {
        method: event ? 'PUT' : 'POST',
        body: {
          ...details,
          date: new Date(details.date as string).toISOString(),
          ticketPrice: Number(details.ticketPrice),
          // Left out when editing: the count may be stale by now and would overwrite new bookings.
          seatsAvailable: event ? undefined : Number(details.seatsAvailable),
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
    <dialog
      ref={dialog}
      aria-labelledby="event-form-title"
      onClose={onClose}
      className="m-auto w-[min(40rem,calc(100vw-2rem))] border border-rail bg-house p-6 text-lamp backdrop:bg-house/90 sm:p-8"
    >
      <h2 id="event-form-title" className="font-poster text-5xl leading-[0.92] uppercase">
        {event ? 'Edit event' : 'Add an event'}
      </h2>
      <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" defaultValue={event?.name} required />
        <Field label="Event code" name="eventCode" defaultValue={event?.eventCode} required />
        <Field label="Venue" name="venue" defaultValue={event?.venue} required />
        <Field label="Category" name="category" defaultValue={event?.category} required />
        <div className="sm:col-span-2">
          <Field
            label="Date and time"
            name="date"
            type="datetime-local"
            min={toInputValue(new Date(Date.now() + 60_000))}
            defaultValue={event && toInputValue(new Date(event.date))}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-5 sm:col-span-2">
          <Field
            label="Ticket price"
            name="ticketPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue={event?.ticketPrice}
            required
          />
          {!event && <Field label="Seats" name="seatsAvailable" type="number" min="1" required />}
        </div>

        {/* Space is kept for the message so the buttons do not jump when it appears. */}
        <div className="-my-2 min-h-5 text-sm text-red-300 sm:col-span-2">{error && <p role="alert">{error}</p>}</div>

        <div className="flex justify-end gap-3 sm:col-span-2">
          <button
            type="button"
            onClick={() => dialog.current!.close()}
            className="h-12 px-5 text-dust transition-colors hover:text-lamp"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="h-12 bg-velvet px-8 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px disabled:cursor-wait disabled:bg-aisle disabled:text-dust"
          >
            {pending ? 'Saving' : 'Save event'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
