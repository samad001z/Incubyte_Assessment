import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EventsPage } from './EventsPage';

const fetchMock = vi.fn<typeof fetch>();

const event = {
  id: 1,
  eventCode: 'JAZZ-01',
  name: 'Jazz Night',
  venue: 'Harbour Hall',
  category: 'Music',
  date: '2099-06-15T18:00:00.000Z',
  ticketPrice: 450,
  seatsAvailable: 12,
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  localStorage.setItem('token', 'abc.def.ghi');
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});

function renderEventsPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<EventsPage />} />
        <Route path="/login" element={<h1>Login</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('EventsPage', () => {
  it('should show a loading state, then the events with the soonest first', async () => {
    fetchMock.mockResolvedValue(
      Response.json([
        { ...event, id: 1, name: 'Later Show', date: '2099-08-01T18:00:00.000Z' },
        { ...event, id: 2, name: 'Sooner Show', date: '2099-07-01T18:00:00.000Z' },
      ]),
    );

    renderEventsPage();

    expect(screen.getByRole('status').textContent).toBe('Loading events');
    const names = await screen.findAllByRole('heading', { level: 2 });
    expect(names.map((name) => name.textContent)).toEqual(['Sooner Show', 'Later Show']);
    expect(screen.queryByRole('status')).toBeNull();
    expect(fetchMock.mock.lastCall![0]).toBe('/api/events');
  });

  it('should say so when there are no upcoming events', async () => {
    fetchMock.mockResolvedValue(Response.json([]));

    renderEventsPage();

    expect((await screen.findByRole('heading', { level: 2 })).textContent).toBe('No upcoming events');
  });
});
