import { useEffect, useState } from 'react';
import { ActionDialog } from '../components/ActionDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { type EventInfo, price, when } from '../components/EventTicket';
import { Field } from '../components/Field';
import { api } from '../lib/api';

const redButton =
  'h-11 bg-velvet px-6 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px';

const rowButton =
  'p-3 font-medium underline decoration-rail underline-offset-4 transition-colors hover:decoration-lamp';

export function AdminPage() {
  const [events, setEvents] = useState<EventInfo[]>();
  const [error, setError] = useState('');
  const [form, setForm] = useState<{ event?: EventInfo }>();
  const [restocking, setRestocking] = useState<EventInfo>();
  const [deleting, setDeleting] = useState<EventInfo>();

  function loadEvents() {
    setError('');
    api<EventInfo[]>('/events').then(
      (found) => setEvents(found.sort((a, b) => a.date.localeCompare(b.date))),
      (failure: Error) => setError(failure.message),
    );
  }

  useEffect(loadEvents, []);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-8 pb-6">
        <h1 className="font-poster text-6xl leading-[0.9] uppercase">Manage events</h1>
        <button type="button" onClick={() => setForm({})} className={redButton}>
          Add event
        </button>
      </div>
      <EventTable
        events={events}
        error={error}
        onRetry={loadEvents}
        onEdit={(event) => setForm({ event })}
        onAddSeats={setRestocking}
        onDelete={setDeleting}
      />
      {form && <EventFormDialog event={form.event} onSaved={loadEvents} onClose={() => setForm(undefined)} />}
      {restocking && (
        <ActionDialog
          title="Add seats"
          submitLabel="Add seats"
          action={(data) =>
            api(`/events/${restocking.id}/add-seats`, { method: 'POST', body: { seats: Number(data.get('seats')) } })
          }
          onDone={loadEvents}
          onClose={() => setRestocking(undefined)}
        >
          <p className="wrap-anywhere text-dust">
            Seats left for {restocking.name}: {restocking.seatsAvailable}
          </p>
          <Field label="Seats to add" name="seats" type="number" min="1" required />
        </ActionDialog>
      )}
      {deleting && (
        <ActionDialog
          title="Delete event"
          submitLabel="Delete event"
          action={() => api(`/events/${deleting.id}`, { method: 'DELETE' })}
          onDone={loadEvents}
          onClose={() => setDeleting(undefined)}
        >
          <p className="wrap-anywhere text-dust">Delete {deleting.name}? This cannot be undone.</p>
        </ActionDialog>
      )}
    </main>
  );
}

type EventTableProps = {
  events: EventInfo[] | undefined;
  error: string;
  onRetry: () => void;
  onEdit: (event: EventInfo) => void;
  onAddSeats: (event: EventInfo) => void;
  onDelete: (event: EventInfo) => void;
};

function EventTable({ events, error, onRetry, onEdit, onAddSeats, onDelete }: EventTableProps) {
  if (error) {
    return (
      <div className="border-t border-rail pt-6">
        <p role="alert" className="text-red-300">
          {error}
        </p>
        <button type="button" onClick={onRetry} className={`mt-5 ${redButton}`}>
          Try again
        </button>
      </div>
    );
  }

  if (!events) {
    return (
      <div role="status" className="grid gap-px border-t border-rail pt-12">
        <span className="sr-only">Loading events</span>
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-12 bg-aisle motion-safe:animate-pulse" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="border-t border-rail pt-6">
        <h2 className="text-lg font-semibold">No upcoming events</h2>
        <p className="mt-1 text-dust">Add one and it goes on sale straight away.</p>
      </div>
    );
  }

  // On narrow screens the table scrolls sideways under a fixed name column. It takes focus so arrow keys can scroll it.
  return (
    <div role="region" aria-label="Upcoming events" tabIndex={0} className="overflow-x-auto border-t border-rail">
      <table className="w-full min-w-5xl text-left text-sm">
        <thead className="text-dust">
          <tr className="*:px-3 *:py-3 *:font-medium">
            <th scope="col" className="sticky left-0 bg-house">
              Event
            </th>
            <th scope="col">Date</th>
            <th scope="col">Venue</th>
            <th scope="col">Category</th>
            <th scope="col" className="text-right">
              Price
            </th>
            <th scope="col" className="text-right">
              Seats left
            </th>
            <th scope="col">Code</th>
            <th scope="col" className="w-0">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="group border-t border-rail/40 *:px-3 *:py-3.5 hover:bg-aisle">
              <th
                scope="row"
                className="sticky left-0 max-w-32 bg-house text-base font-semibold wrap-anywhere group-hover:bg-aisle sm:max-w-72"
              >
                {event.name}
              </th>
              <td className="whitespace-nowrap">{when.format(new Date(event.date))}</td>
              <td className="max-w-60 wrap-anywhere">{event.venue}</td>
              <td className="capitalize">{event.category}</td>
              <td className="text-right">{price.format(event.ticketPrice)}</td>
              <td className="text-right tabular-nums">{event.seatsAvailable}</td>
              <td className="whitespace-nowrap text-dust">{event.eventCode}</td>
              <td className="py-1! pl-0! whitespace-nowrap">
                <button
                  type="button"
                  aria-label={`Edit ${event.name}`}
                  onClick={() => onEdit(event)}
                  className={rowButton}
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Add seats to ${event.name}`}
                  onClick={() => onAddSeats(event)}
                  className={rowButton}
                >
                  Add seats
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${event.name}`}
                  onClick={() => onDelete(event)}
                  className={rowButton}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
