import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingsPage } from './BookingsPage';

const fetchMock = vi.fn<typeof fetch>();

const booking = {
  id: 42,
  tickets: 2,
  totalPrice: 399,
  status: 'CONFIRMED',
  event: { name: 'Jazz Night', venue: 'Harbour Hall', date: '2099-06-15T18:00:00.000Z' },
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function renderBookingsPage() {
  render(
    <MemoryRouter>
      <BookingsPage />
    </MemoryRouter>,
  );
}

describe('BookingsPage', () => {
  it('should show a loading state, then the bookings', async () => {
    fetchMock.mockResolvedValue(Response.json([booking]));

    renderBookingsPage();

    expect(screen.getByRole('status').textContent).toBe('Loading bookings');
    await screen.findByRole('heading', { level: 2, name: 'Jazz Night' });
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByText('Booking 42')).toBeTruthy();
    expect(screen.getByText('2 tickets')).toBeTruthy();
    expect(screen.getByText('₹399')).toBeTruthy();
    expect(fetchMock.mock.lastCall![0]).toBe('/api/bookings/me');
  });

  it('should point to the events page when there are no bookings', async () => {
    fetchMock.mockResolvedValue(Response.json([]));

    renderBookingsPage();

    await screen.findByRole('heading', { level: 2, name: 'No bookings yet' });
    expect(screen.getByRole('link', { name: 'Find an event' }).getAttribute('href')).toBe('/');
  });

  it('should show the API error and load the bookings on a second try', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'Internal Server Error' }, { status: 500 }));
    fetchMock.mockResolvedValueOnce(Response.json([booking]));

    renderBookingsPage();

    expect((await screen.findByRole('alert')).textContent).toBe('Internal Server Error');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await screen.findByRole('heading', { name: 'Jazz Night' });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should cancel a booking only after the user confirms', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([booking]));
    fetchMock.mockResolvedValueOnce(Response.json({ id: 42, tickets: 2, totalPrice: 399, status: 'CANCELLED' }));
    renderBookingsPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(fetchMock).toHaveBeenCalledOnce();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }));

    await screen.findByText('Cancelled');
    expect(screen.getByRole('heading', { name: 'Jazz Night' })).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    const [url, init] = fetchMock.mock.lastCall!;
    expect(url).toBe('/api/bookings/42/cancel');
    expect(init?.method).toBe('POST');
  });
});
