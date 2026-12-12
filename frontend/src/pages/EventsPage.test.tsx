import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('should show the API error and load the events on a second try', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'Internal Server Error' }, { status: 500 }));
    fetchMock.mockResolvedValueOnce(Response.json([event]));

    renderEventsPage();

    expect((await screen.findByRole('alert')).textContent).toBe('Internal Server Error');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await screen.findByRole('heading', { name: 'Jazz Night' });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should book from a ticket and refresh the seats left', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    fetchMock.mockResolvedValueOnce(Response.json({ id: 42, tickets: 1, totalPrice: 450 }, { status: 201 }));
    fetchMock.mockResolvedValueOnce(Response.json([{ ...event, seatsAvailable: 11 }]));
    renderEventsPage();
    await screen.findByText('12 seats left');
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Book' }));
    screen.getByRole('dialog', { name: 'Jazz Night' });
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Done' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    await screen.findByText('11 seats left');
  });
});
