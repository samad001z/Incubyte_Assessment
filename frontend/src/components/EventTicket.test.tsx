import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EventTicket } from './EventTicket';

const jazzNight = {
  id: 1,
  eventCode: 'JAZZ-01',
  name: 'Jazz Night',
  venue: 'Harbour Hall',
  category: 'Music',
  date: '2099-06-15T18:00:00.000Z',
  ticketPrice: 450,
  seatsAvailable: 12,
};

function renderBookButton(changes = {}) {
  render(<EventTicket event={{ ...jazzNight, ...changes }} onBook={() => {}} />);
  return screen.getByRole<HTMLButtonElement>('button');
}

describe('EventTicket', () => {
  it('should offer booking for an upcoming event with seats left', () => {
    const button = renderBookButton();

    expect(button.textContent).toBe('Book');
    expect(button.disabled).toBe(false);
  });

  it('should disable booking when the event is sold out', () => {
    const button = renderBookButton({ seatsAvailable: 0 });

    expect(button.textContent).toBe('Sold out');
    expect(button.disabled).toBe(true);
  });

  it('should disable booking when the event has started', () => {
    const button = renderBookButton({ date: '2020-06-15T18:00:00.000Z' });

    expect(button.textContent).toBe('Started');
    expect(button.disabled).toBe(true);
  });
});
