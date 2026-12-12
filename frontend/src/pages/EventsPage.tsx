import { useEffect, useState } from 'react';
import { type EventInfo, EventTicket } from '../components/EventTicket';
import { api } from '../lib/api';

export function EventsPage() {
  const [events, setEvents] = useState<EventInfo[]>();
  const [error, setError] = useState('');

  function loadEvents() {
    setError('');
    api<EventInfo[]>('/events').then(
      (found) => setEvents(found.sort((a, b) => a.date.localeCompare(b.date))),
      (failure: Error) => setError(failure.message),
    );
  }

  useEffect(loadEvents, []);

  if (error) {
    return (
      <>
        <p role="alert">{error}</p>
        <button type="button" onClick={loadEvents}>
          Try again
        </button>
      </>
    );
  }
  if (!events) return <p role="status">Loading events</p>;
  if (events.length === 0) return <h2>No upcoming events</h2>;

  return events.map((event) => <EventTicket key={event.id} event={event} />);
}
