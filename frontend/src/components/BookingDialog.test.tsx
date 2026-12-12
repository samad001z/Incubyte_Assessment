import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BookingDialog } from './BookingDialog';

const jazzNight = {
  id: 7,
  eventCode: 'JAZZ-01',
  name: 'Jazz Night',
  venue: 'Harbour Hall',
  category: 'Music',
  date: '2099-06-15T18:00:00.000Z',
  ticketPrice: 199.5,
  seatsAvailable: 3,
};

function button(name: string) {
  return screen.getByRole<HTMLButtonElement>('button', { name });
}

describe('BookingDialog', () => {
  it('should update the total as tickets are added and removed', async () => {
    render(<BookingDialog event={jazzNight} />);
    expect(screen.getByLabelText('Tickets').textContent).toBe('1');
    expect(screen.getByLabelText('Total').textContent).toBe('₹199.50');

    await userEvent.click(button('Add a ticket'));
    expect(screen.getByLabelText('Tickets').textContent).toBe('2');
    expect(screen.getByLabelText('Total').textContent).toBe('₹399');

    await userEvent.click(button('Remove a ticket'));
    expect(screen.getByLabelText('Total').textContent).toBe('₹199.50');
  });

  it('should keep the count between one and the seats available', async () => {
    render(<BookingDialog event={jazzNight} />);
    expect(button('Remove a ticket').disabled).toBe(true);

    await userEvent.click(button('Add a ticket'));
    await userEvent.click(button('Add a ticket'));

    expect(screen.getByLabelText('Tickets').textContent).toBe('3');
    expect(button('Add a ticket').disabled).toBe(true);
    expect(button('Remove a ticket').disabled).toBe(false);
  });
});
