import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const fetchMock = vi.fn<typeof fetch>();
const onBooked = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  onBooked.mockReset();
});

describe('BookingDialog', () => {
  it('should update the total as tickets are added and removed', async () => {
    render(<BookingDialog event={jazzNight} onBooked={onBooked} onClose={() => {}} />);
    expect(screen.getByLabelText('Tickets').textContent).toBe('1');
    expect(screen.getByLabelText('Total').textContent).toBe('₹199.50');

    await userEvent.click(button('Add a ticket'));
    expect(screen.getByLabelText('Tickets').textContent).toBe('2');
    expect(screen.getByLabelText('Total').textContent).toBe('₹399');

    await userEvent.click(button('Remove a ticket'));
    expect(screen.getByLabelText('Total').textContent).toBe('₹199.50');
  });

  it('should keep the count between one and the seats available', async () => {
    render(<BookingDialog event={jazzNight} onBooked={onBooked} onClose={() => {}} />);
    expect(button('Remove a ticket').disabled).toBe(true);

    await userEvent.click(button('Add a ticket'));
    await userEvent.click(button('Add a ticket'));

    expect(screen.getByLabelText('Tickets').textContent).toBe('3');
    expect(button('Add a ticket').disabled).toBe(true);
    expect(button('Remove a ticket').disabled).toBe(false);
  });

  it('should book the chosen tickets and show the booked ticket', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 42, tickets: 2, totalPrice: 399 }, { status: 201 }));
    render(<BookingDialog event={jazzNight} onBooked={onBooked} onClose={() => {}} />);

    await userEvent.click(button('Add a ticket'));
    await userEvent.click(button('Confirm booking'));

    await screen.findByRole('heading', { name: 'You’re booked' });
    expect(screen.getByText('Booking 42')).toBeTruthy();
    expect(screen.getByText('2 tickets')).toBeTruthy();
    expect(screen.getByText('₹399')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).toBeNull();
    expect(onBooked).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.lastCall!;
    expect(url).toBe('/api/events/7/book');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"tickets":2}');
  });

  it('should show the API error and let the user try again', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'Not enough seats available' }, { status: 400 }));
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    render(<BookingDialog event={jazzNight} onBooked={onBooked} onClose={() => {}} />);

    await userEvent.click(button('Confirm booking'));
    expect((await screen.findByRole('alert')).textContent).toBe('Not enough seats available');
    expect(onBooked).not.toHaveBeenCalled();
    expect(button('Confirm booking').disabled).toBe(false);

    await userEvent.click(button('Confirm booking'));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(button('Booking').disabled).toBe(true);
  });
});
