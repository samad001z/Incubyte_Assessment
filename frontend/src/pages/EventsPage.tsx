import { useEffect, useState } from 'react';
import { Auditorium } from '../components/Auditorium';
import { BookingDialog } from '../components/BookingDialog';
import { Curtain } from '../components/Curtain';
import { EventSearch } from '../components/EventSearch';
import { type EventInfo, EventTicket } from '../components/EventTicket';
import { api } from '../lib/api';

// The next event gets the full width, and so does a last ticket that would sit alone in its row.
const ticketGrid =
  'grid gap-5 lg:grid-cols-2 lg:gap-6 lg:[&>li:first-child]:col-span-2 lg:[&>li:last-child:nth-child(even)]:col-span-2';

function resultText(count: number) {
  if (count === 0) return 'No events match your search';
  return count === 1 ? '1 event found' : `${count} events found`;
}

export function EventsPage() {
  const [events, setEvents] = useState<EventInfo[]>();
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<EventInfo>();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([]);

  function loadEvents() {
    let stale = false;
    setError('');
    api<EventInfo[]>(query ? `/events/search?${query}` : '/events').then(
      (found) => {
        // Only the full list knows every category.
        if (!query) setCategories([...new Set(found.map((event) => event.category))].sort());
        if (!stale) setEvents(found.sort((a, b) => a.date.localeCompare(b.date)));
      },
      (failure: Error) => {
        if (!stale) setError(failure.message);
      },
    );
    // Runs when the search changes, so a slow older response cannot replace newer results.
    return () => {
      stale = true;
    };
  }

  useEffect(loadEvents, [query]);

  return (
    <main className="overflow-x-clip pb-20">
      <header className="relative -mt-24 grid h-[min(26rem,62dvh)] content-center justify-items-center pt-12 sm:-mt-16 sm:pt-0 bg-radial-[at_50%_0%] from-[#4a0711] to-house to-75% px-6 text-center">
        <Curtain className="absolute top-0 left-0 h-[34rem] w-[clamp(5rem,24vw,22rem)]" />
        <Curtain className="absolute top-0 right-0 h-[34rem] w-[clamp(5rem,24vw,22rem)] -scale-x-100" />
        <h1 className="relative mt-6 font-poster text-8xl leading-[0.9] uppercase md:text-[10rem]">What&rsquo;s on</h1>
        <p className="relative mt-4 max-w-56 text-pretty text-lamp sm:max-w-none">Pick a show and book your seat.</p>
      </header>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <EventSearch categories={categories} onSearch={setQuery} />
        {query && (
          <div className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            {events && !error && (
              <p role="status" className="text-lg font-semibold">
                {resultText(events.length)}
              </p>
            )}
            <button
              type="reset"
              form="event-search"
              className="py-2 text-sm font-medium underline decoration-rail underline-offset-4 transition-colors hover:decoration-lamp"
            >
              Clear search
            </button>
          </div>
        )}
        <div className="mt-6">
          <EventList events={events} searching={query !== ''} error={error} onRetry={loadEvents} onBook={setSelected} />
        </div>
      </div>

      {selected && <BookingDialog event={selected} onBooked={loadEvents} onClose={() => setSelected(undefined)} />}
    </main>
  );
}

type EventListProps = {
  events: EventInfo[] | undefined;
  searching: boolean;
  error: string;
  onRetry: () => void;
  onBook: (event: EventInfo) => void;
};

function EventList({ events, searching, error, onRetry, onBook }: EventListProps) {
  if (error) {
    return (
      <div className="py-12 text-center">
        <p role="alert" className="text-lg text-red-300">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 h-11 bg-velvet px-6 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!events) {
    return (
      <div role="status" className={ticketGrid}>
        <span className="sr-only">Loading events</span>
        {[0, 1, 2].map((stub) => (
          <div key={stub} className="ticket-tall sm:ticket-wide h-80 bg-aisle first-of-type:lg:col-span-2 motion-safe:animate-pulse sm:h-64" />
        ))}
      </div>
    );
  }

  if (events.length === 0 && !searching) {
    return (
      <div className="text-center">
        <h2 className="font-poster text-5xl uppercase">No upcoming events</h2>
        <p className="mt-3 text-dust">The house is empty for now. New shows appear here when they go on sale.</p>
        <Auditorium rolling={false} className="mx-auto mt-2 aspect-square w-full max-w-md mask-x-from-85% mask-b-from-80%" />
      </div>
    );
  }

  return (
    <ul className={ticketGrid}>
      {events.map((event) => (
        <li key={event.id} className="@container">
          <EventTicket event={event} onBook={() => onBook(event)} />
        </li>
      ))}
    </ul>
  );
}
