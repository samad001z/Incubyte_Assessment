import { useEffect, useState } from 'react';
import { type EventInfo, EventTicket } from '../components/EventTicket';
import { api } from '../lib/api';

export function EventsPage() {
  const [events, setEvents] = useState<EventInfo[]>();

  useEffect(() => {
    api<EventInfo[]>('/events').then((found) => setEvents(found.sort((a, b) => a.date.localeCompare(b.date))));
  }, []);

  if (!events) return <p role="status">Loading events</p>;
  if (events.length === 0) return <h2>No upcoming events</h2>;

  return events.map((event) => <EventTicket key={event.id} event={event} />);
}
