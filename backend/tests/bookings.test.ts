import request from 'supertest';
import app from '../src/app';
import { db } from './database';
import { createUserToken } from './helpers/auth';
import { bookTickets, createBookingEvent, setupBooking } from './helpers/bookings';
import { createTestEvent, eventFixture, getAvailableSeats } from './helpers/events';

describe('Bookings: POST /api/events/:id/book', () => {
  it('should require a token to book tickets', async () => {
    const event = await createBookingEvent();
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 2 })
      .expect(401);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should book tickets and reduce available seats by the requested count', async () => {
    const { token, event } = await setupBooking();

    const response = await bookTickets(token, event.id, 2).expect(201);

    expect(response.body).toMatchObject({ id: expect.any(Number), eventId: event.id, tickets: 2 });
    const updated = await getAvailableSeats(event.id);
    expect(updated.seatsAvailable).toBe(event.seatsAvailable - 2);
  });

  it('should store the booking with user, event, ticket count, total price, timestamp and confirmed status', async () => {
    const { user, token, event } = await setupBooking(12.347);
    const started = Date.now();

    const { body } = await bookTickets(token, event.id, 2).expect(201);

    expect(body).toEqual({
      id: expect.any(Number),
      eventId: event.id,
      userId: user.id,
      tickets: 2,
      totalPrice: 24.69,
      status: 'CONFIRMED',
      bookedAt: expect.any(String),
    });
    const bookedAt = new Date(body.bookedAt);
    expect(bookedAt.getTime()).toBeGreaterThanOrEqual(started);
    expect(bookedAt.getTime()).toBeLessThanOrEqual(Date.now());
    const saved = await db.booking.findUnique({ where: { id: body.id } });
    expect(saved).toEqual({ ...body, bookedAt });
  });

  it('should keep the booking total at the old price if the event price changes later', async () => {
    const { token, event } = await setupBooking(49.95);
    const { body } = await bookTickets(token, event.id, 2).expect(201);
    expect(body.totalPrice).toBe(99.90);

    await db.event.update({ where: { id: event.id }, data: { ticketPrice: 75 } });

    const saved = await db.booking.findUniqueOrThrow({ where: { id: body.id } });
    expect(saved.totalPrice).toBe(99.90);
  });

  it.each([0, -1, 2.5])('should reject booking %s tickets', async (tickets) => {
    const { token, event } = await setupBooking();

    const response = await bookTickets(token, event.id, tickets).expect(400);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should reject booking when requested tickets exceed available seats', async () => {
    const { token, event } = await setupBooking();

    const response = await bookTickets(token, event.id, event.seatsAvailable + 1).expect(400);

    expect(response.body).toEqual({ error: 'Not enough seats available' });
    expect(await db.booking.count()).toBe(0);
  });

  it('should not change available seats when a booking is rejected', async () => {
    const { token, event } = await setupBooking();

    await bookTickets(token, event.id, event.seatsAvailable + 1).expect(400);

    const saved = await getAvailableSeats(event.id);
    expect(saved.seatsAvailable).toBe(event.seatsAvailable);
  });

  it('should prevent booking an event whose date and time have passed', async () => {
    const { token, event } = await setupBooking();
    await db.event.update({
      where: { id: event.id },
      data: { date: new Date(Date.now() - 60_000) },
    });

    const response = await bookTickets(token, event.id, 2).expect(400);

    expect(response.body.error).toMatch(/\S/);
    expect(await db.booking.count()).toBe(0);
    const saved = await getAvailableSeats(event.id);
    expect(saved.seatsAvailable).toBe(event.seatsAvailable);
  });

  it('should return 404 when booking a non-existent event', async () => {
    const token = await createUserToken();
    const missingId = 1;

    const response = await bookTickets(token, missingId, 2).expect(404);

    expect(response.body).toEqual({ error: 'Event not found' });
    expect(await db.booking.count()).toBe(0);
  });
});

describe('Bookings: GET /api/bookings/me', () => {
  it('should return all bookings of the logged-in user', async () => {
    const { token, event } = await setupBooking();
    const otherEvent = await createTestEvent({
      ...eventFixture('Rock Night', 3),
      venue: 'City Auditorium',
    });
    const { body: newer } = await bookTickets(token, event.id, 2).expect(201);
    const { body: older } = await bookTickets(token, otherEvent.id, 1).expect(201);
    const bookedAt = new Date(Date.now() - 60_000);
    await db.booking.update({ where: { id: older.id }, data: { bookedAt } });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual([
      { ...newer, event: { name: event.name, venue: event.venue, date: event.date.toISOString() } },
      {
        ...older,
        bookedAt: bookedAt.toISOString(),
        event: { name: otherEvent.name, venue: otherEvent.venue, date: otherEvent.date.toISOString() },
      },
    ]);
  });

  it('should not return bookings made by other users', async () => {
    const { token, event } = await setupBooking();
    const otherToken = await createUserToken();
    const { body: own } = await bookTickets(token, event.id, 1).expect(201);
    await bookTickets(otherToken, event.id, 2).expect(201);

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.map((booking: { id: number }) => booking.id)).toEqual([own.id]);
  });
});

function cancelBooking(token: string, bookingId: number) {
  return request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set('Authorization', `Bearer ${token}`);
}

describe('Bookings: POST /api/bookings/:id/cancel', () => {
  it('should allow a user to cancel their own booking before the event starts', async () => {
    const { token, event } = await setupBooking();
    const { body: booking } = await bookTickets(token, event.id, 2).expect(201);

    const response = await cancelBooking(token, booking.id).expect(200);

    expect(response.body).toEqual({ ...booking, status: 'CANCELLED' });
  });

  it('should mark the booking as cancelled and return its tickets to available seats', async () => {
    const { token, event } = await setupBooking();
    const { body: booking } = await bookTickets(token, event.id, 2).expect(201);
    const before = await getAvailableSeats(event.id);

    await cancelBooking(token, booking.id).expect(200);

    const saved = await db.booking.findUniqueOrThrow({ where: { id: booking.id } });
    expect(saved.status).toBe('CANCELLED');
    const after = await getAvailableSeats(event.id);
    expect(after.seatsAvailable).toBe(before.seatsAvailable + booking.tickets);
  });

  it('should prevent a user from cancelling another user\'s booking', async () => {
    const { token, event } = await setupBooking();
    const { body: booking } = await bookTickets(token, event.id, 2).expect(201);
    const otherToken = await createUserToken();
    const before = await getAvailableSeats(event.id);

    const response = await cancelBooking(otherToken, booking.id).expect(403);

    expect(response.body.error).toMatch(/\S/);
    const saved = await db.booking.findUniqueOrThrow({ where: { id: booking.id } });
    expect(saved.status).toBe('CONFIRMED');
    expect(await getAvailableSeats(event.id)).toEqual(before);
  });

  it('should prevent cancellation if the event has already started', async () => {
    const { token, event } = await setupBooking();
    const { body: booking } = await bookTickets(token, event.id, 2).expect(201);
    await db.event.update({
      where: { id: event.id },
      data: { date: new Date(Date.now() - 60_000) },
    });
    const before = await getAvailableSeats(event.id);

    const response = await cancelBooking(token, booking.id).expect(400);

    expect(response.body.error).toMatch(/\S/);
    const saved = await db.booking.findUniqueOrThrow({ where: { id: booking.id } });
    expect(saved.status).toBe('CONFIRMED');
    expect(await getAvailableSeats(event.id)).toEqual(before);
  });

  it('should prevent cancelling an already cancelled booking', async () => {
    const { token, event } = await setupBooking();
    const { body: booking } = await bookTickets(token, event.id, 2).expect(201);
    await cancelBooking(token, booking.id).expect(200);
    const afterFirst = await getAvailableSeats(event.id);

    const response = await cancelBooking(token, booking.id).expect(400);

    expect(response.body).toEqual({ error: 'Booking is already cancelled' });
    expect(await getAvailableSeats(event.id)).toEqual(afterFirst);
  });

  it('should return 404 when cancelling a non-existent booking', async () => {
    const token = await createUserToken();
    const missingId = 1;

    const response = await cancelBooking(token, missingId).expect(404);

    expect(response.body).toEqual({ error: 'Booking not found' });
  });
});
