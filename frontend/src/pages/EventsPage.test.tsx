import { act, render, screen, waitFor } from '@testing-library/react';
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

  it('should search with only the filters that are filled in', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([event, { ...event, id: 2, name: 'Hamlet', category: 'Theatre' }]));
    renderEventsPage();
    await screen.findByRole('heading', { name: 'Hamlet' });
    fetchMock.mockResolvedValueOnce(Response.json([event]));

    await userEvent.type(screen.getByLabelText('Event name'), 'jazz & blues');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Music');
    await userEvent.type(screen.getByLabelText('From'), '2099-06-01');
    await userEvent.type(screen.getByLabelText('To'), '2099-06-15');
    await userEvent.type(screen.getByLabelText('Max price'), '500');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Hamlet' })).toBeNull());
    const [path, query] = (fetchMock.mock.lastCall![0] as string).split('?');
    expect(path).toBe('/api/events/search');
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      name: 'jazz & blues',
      category: 'Music',
      from: new Date(2099, 5, 1).toISOString(),
      to: new Date(2099, 5, 15, 23, 59, 59, 999).toISOString(),
      maxPrice: '500',
    });
  });

  it('should say when nothing matches and bring every event back when the search is cleared', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    renderEventsPage();
    await screen.findByRole('heading', { name: 'Jazz Night' });
    const name = screen.getByLabelText<HTMLInputElement>('Event name');
    fetchMock.mockResolvedValueOnce(Response.json([]));

    await userEvent.type(name, 'opera');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect((await screen.findByText('No events match your search')).getAttribute('role')).toBe('status');
    expect(screen.queryByText('No upcoming events')).toBeNull();

    fetchMock.mockResolvedValueOnce(Response.json([event]));
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    await screen.findByRole('heading', { name: 'Jazz Night' });
    expect(name.value).toBe('');
    expect(fetchMock.mock.lastCall![0]).toBe('/api/events');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('should ignore a slow earlier response when a newer search has finished', async () => {
    let respondLate!: (response: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (respondLate = resolve)));
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    renderEventsPage();

    await userEvent.type(screen.getByLabelText('Event name'), 'jazz');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByText('1 event found');
    await act(async () => respondLate(Response.json([event, { ...event, id: 2, name: 'Hamlet' }])));

    expect(screen.getByRole('status').textContent).toBe('1 event found');
    expect(screen.queryByRole('heading', { name: 'Hamlet' })).toBeNull();
  });
});
