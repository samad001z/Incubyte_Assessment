import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminPage } from './AdminPage';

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
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

async function fillInForm(changes: Record<string, string> = {}) {
  await userEvent.click(await screen.findByRole('button', { name: 'Add event' }));
  const values = {
    Name: 'Jazz Night',
    'Event code': 'JAZZ-01',
    Venue: 'Harbour Hall',
    Category: 'Music',
    'Date and time': '2099-06-15T18:00',
    'Ticket price': '450',
    Seats: '12',
    ...changes,
  };
  for (const [label, value] of Object.entries(values)) {
    await userEvent.type(screen.getByLabelText(label), value);
  }
}

describe('AdminPage', () => {
  it('should show a loading state, then the events with the soonest first', async () => {
    fetchMock.mockResolvedValue(
      Response.json([
        { ...event, id: 1, eventCode: 'LATE-1', date: '2099-08-01T18:00:00.000Z' },
        { ...event, id: 2, eventCode: 'SOON-1', date: '2099-07-01T18:00:00.000Z' },
      ]),
    );

    render(<AdminPage />);

    expect(screen.getByRole('status').textContent).toBe('Loading events');
    const rows = (await screen.findAllByRole('row')).slice(1);
    expect(rows).toHaveLength(2);
    within(rows[0]).getByText('SOON-1');
    within(rows[1]).getByText('LATE-1');
    within(rows[0]).getByRole('rowheader', { name: 'Jazz Night' });
    within(rows[0]).getByRole('cell', { name: 'Harbour Hall' });
    within(rows[0]).getByRole('cell', { name: 'Music' });
    within(rows[0]).getByRole('cell', { name: '₹450' });
    within(rows[0]).getByRole('cell', { name: '12' });
    expect(fetchMock.mock.lastCall![0]).toBe('/api/events');
  });

  it('should say so when there are no upcoming events', async () => {
    fetchMock.mockResolvedValue(Response.json([]));

    render(<AdminPage />);

    expect(await screen.findByText('No upcoming events')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('should show the API error and load again when the admin retries', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'Internal server error' }, { status: 500 }));
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    render(<AdminPage />);

    expect((await screen.findByRole('alert')).textContent).toBe('Internal server error');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('rowheader', { name: 'Jazz Night' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('should add an event and load the list again', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([]));
    render(<AdminPage />);
    await fillInForm();
    fetchMock.mockResolvedValueOnce(Response.json(event, { status: 201 }));
    fetchMock.mockResolvedValueOnce(Response.json([event]));

    await userEvent.click(screen.getByRole('button', { name: 'Save event' }));

    expect(await screen.findByRole('rowheader', { name: 'Jazz Night' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    const [url, options] = fetchMock.mock.calls[1];
    expect(url).toBe('/api/events');
    expect(options!.method).toBe('POST');
    expect(JSON.parse(options!.body as string)).toEqual({
      name: 'Jazz Night',
      eventCode: 'JAZZ-01',
      venue: 'Harbour Hall',
      category: 'Music',
      date: new Date('2099-06-15T18:00').toISOString(),
      ticketPrice: 450,
      seatsAvailable: 12,
    });
  });

  it('should keep the form open with the API error and block a second submit', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([]));
    render(<AdminPage />);
    await fillInForm();
    let respond!: (response: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)));
    const save = screen.getByRole<HTMLButtonElement>('button', { name: 'Save event' });

    await userEvent.click(save);
    expect(save.disabled).toBe(true);
    respond(Response.json({ error: 'Event code already in use' }, { status: 409 }));

    expect((await screen.findByRole('alert')).textContent).toBe('Event code already in use');
    expect(save.disabled).toBe(false);
    expect(screen.getByLabelText<HTMLInputElement>('Event code').value).toBe('JAZZ-01');
  });

  it.each([
    ['a past date', { 'Date and time': '2020-01-01T18:00' }],
    ['a negative price', { 'Ticket price': '-5' }],
    ['no seats', { Seats: '0' }],
  ])('should not save an event with %s', async (_case, change) => {
    fetchMock.mockResolvedValueOnce(Response.json([]));
    render(<AdminPage />);
    await fillInForm(change);
    fetchMock.mockResolvedValue(Response.json([]));

    await userEvent.click(screen.getByRole('button', { name: 'Save event' }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('should edit an event without touching its seats', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    render(<AdminPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Jazz Night' }));
    expect(screen.queryByLabelText('Seats')).toBeNull();
    await userEvent.clear(screen.getByLabelText('Name'));
    await userEvent.type(screen.getByLabelText('Name'), 'Late Jazz Night');
    fetchMock.mockResolvedValueOnce(Response.json(event));
    fetchMock.mockResolvedValueOnce(Response.json([{ ...event, name: 'Late Jazz Night' }]));
    await userEvent.click(screen.getByRole('button', { name: 'Save event' }));

    expect(await screen.findByRole('rowheader', { name: 'Late Jazz Night' })).toBeTruthy();
    const [url, options] = fetchMock.mock.calls[1];
    expect(url).toBe('/api/events/1');
    expect(options!.method).toBe('PUT');
    expect(JSON.parse(options!.body as string)).toEqual({
      name: 'Late Jazz Night',
      eventCode: 'JAZZ-01',
      venue: 'Harbour Hall',
      category: 'Music',
      date: '2099-06-15T18:00:00.000Z',
      ticketPrice: 450,
    });
  });

  it('should add seats to an event', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    render(<AdminPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add seats to Jazz Night' }));
    await userEvent.type(screen.getByLabelText('Seats to add'), '20');
    fetchMock.mockResolvedValueOnce(Response.json({ ...event, seatsAvailable: 32 }));
    fetchMock.mockResolvedValueOnce(Response.json([{ ...event, seatsAvailable: 32 }]));
    await userEvent.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(await screen.findByRole('cell', { name: '32' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    const [url, options] = fetchMock.mock.calls[1];
    expect(url).toBe('/api/events/1/add-seats');
    expect(options!.method).toBe('POST');
    expect(JSON.parse(options!.body as string)).toEqual({ seats: 20 });
  });

  it('should delete an event only after the admin confirms', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    render(<AdminPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Jazz Night' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Delete Jazz Night' }));
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByText('No upcoming events')).toBeTruthy();
    const [url, options] = fetchMock.mock.calls[1];
    expect(url).toBe('/api/events/1');
    expect(options!.method).toBe('DELETE');
  });

  it.each([
    ['Delete Jazz Night', 'Delete event', 'Cannot delete an event that has bookings', 409],
    ['Add seats to Jazz Night', 'Add seats', 'Event not found', 404],
  ])('should block a second submit and show the API error after %s', async (open, submit, message, status) => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    render(<AdminPage />);
    await userEvent.click(await screen.findByRole('button', { name: open }));
    const seats = screen.queryByLabelText('Seats to add');
    if (seats) await userEvent.type(seats, '20');
    let respond!: (response: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)));
    const button = screen.getByRole<HTMLButtonElement>('button', { name: submit });

    await userEvent.click(button);
    expect(button.disabled).toBe(true);
    respond(Response.json({ error: message }, { status }));

    expect((await screen.findByRole('alert')).textContent).toBe(message);
    expect(button.disabled).toBe(false);
  });

  it.each([
    ['nothing', ''],
    ['zero', '0'],
  ])('should not add seats when the admin enters %s', async (_case, seats) => {
    fetchMock.mockResolvedValueOnce(Response.json([event]));
    render(<AdminPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Add seats to Jazz Night' }));
    if (seats) await userEvent.type(screen.getByLabelText('Seats to add'), seats);
    fetchMock.mockResolvedValue(Response.json([event]));

    await userEvent.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
