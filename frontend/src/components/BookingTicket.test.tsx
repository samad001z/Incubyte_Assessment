import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BookingTicket } from './BookingTicket';

const booking = {
  id: 42,
  tickets: 2,
  totalPrice: 399,
  status: 'CONFIRMED',
  event: { name: 'Jazz Night', venue: 'Harbour Hall', date: '2099-06-15T18:00:00.000Z' },
};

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
});
