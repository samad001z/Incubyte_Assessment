import { useEffect, useState } from 'react';
import { type EventInfo, price, when } from '../components/EventTicket';
import { api } from '../lib/api';

export function AdminPage() {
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
  if (events.length === 0) return <p>No upcoming events</p>;

  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Event</th>
          <th scope="col">Date</th>
          <th scope="col">Venue</th>
          <th scope="col">Category</th>
          <th scope="col">Price</th>
          <th scope="col">Seats left</th>
          <th scope="col">Code</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id}>
            <th scope="row">{event.name}</th>
            <td>{when.format(new Date(event.date))}</td>
            <td>{event.venue}</td>
            <td>{event.category}</td>
            <td>{price.format(event.ticketPrice)}</td>
            <td>{event.seatsAvailable}</td>
            <td>{event.eventCode}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
