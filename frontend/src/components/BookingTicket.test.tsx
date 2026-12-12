import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BookingTicket } from './BookingTicket';

const booking = {
  id: 42,
  tickets: 2,
  totalPrice: 399,
  status: 'CONFIRMED',
  event: { name: 'Jazz Night', venue: 'Harbour Hall', date: '2099-06-15T18:00:00.000Z' },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('BookingTicket', () => {
  it('should offer Cancel for a confirmed booking before the event starts', () => {
    render(<BookingTicket booking={booking} onCancelled={() => {}} />);

    expect(screen.getByRole('button', { name: 'Cancel booking' })).toBeTruthy();
  });

  it('should not offer Cancel for a cancelled booking', () => {
    render(<BookingTicket booking={{ ...booking, status: 'CANCELLED' }} onCancelled={() => {}} />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Cancelled')).toBeTruthy();
  });

  it('should not offer Cancel once the event has started', () => {
    render(<BookingTicket booking={{ ...booking, event: { ...booking.event, date: '2020-06-15T18:00:00.000Z' } }} onCancelled={() => {}} />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Event started')).toBeTruthy();
  });

  it('should show the API error when cancelling fails and block double clicks', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);
    const message = 'Cannot cancel after the event has started';
    fetchMock.mockResolvedValueOnce(Response.json({ error: message }, { status: 400 }));
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    const onCancelled = vi.fn();
    render(<BookingTicket booking={booking} onCancelled={onCancelled} />);

    await userEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }));
    expect((await screen.findByRole('alert')).textContent).toBe(message);
    expect(onCancelled).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Cancelling' }).disabled).toBe(true);
  });
});
