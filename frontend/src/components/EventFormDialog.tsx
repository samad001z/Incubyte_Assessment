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
    <dialog
      ref={dialog}
      aria-labelledby="event-form-title"
      onClose={onClose}
      className="m-auto w-[min(40rem,calc(100vw-2rem))] border border-rail bg-house p-6 text-lamp backdrop:bg-house/90 sm:p-8"
    >
      <h2 id="event-form-title" className="font-poster text-5xl leading-[0.92] uppercase">
        Add an event
      </h2>
      <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" required />
        <Field label="Event code" name="eventCode" required />
        <Field label="Venue" name="venue" required />
        <Field label="Category" name="category" required />
        <div className="sm:col-span-2">
          <Field label="Date and time" name="date" type="datetime-local" min={earliestStart()} required />
        </div>
        <div className="grid grid-cols-2 gap-5 sm:col-span-2">
          <Field label="Ticket price" name="ticketPrice" type="number" min="0" step="0.01" required />
          <Field label="Seats" name="seatsAvailable" type="number" min="1" required />
        </div>

        {/* Space is kept for the message so the buttons do not jump when it appears. */}
        <div className="-my-2 min-h-5 text-sm text-red-300 sm:col-span-2">{error && <p role="alert">{error}</p>}</div>

        <div className="flex gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="h-12 bg-velvet px-8 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px disabled:cursor-wait disabled:bg-aisle disabled:text-dust"
          >
            {pending ? 'Saving' : 'Save event'}
          </button>
          <button
            type="button"
            onClick={() => dialog.current!.close()}
            className="h-12 px-5 text-dust transition-colors hover:text-lamp"
          >
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
