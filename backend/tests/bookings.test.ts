import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import { db } from './database';

function createEvent(ticketPrice = 49.95) {
  return db.event.create({
    data: {
      eventCode: 'JAZZ-001',
      name: 'Jazz Night',
      venue: 'City Auditorium',
      category: 'concert',
      date: new Date(Date.now() + 86_400_000),
      ticketPrice,
      seatsAvailable: 10,
    },
  });
}

async function createCustomer() {
  const user = await db.user.create({
    data: { name: 'Asha Rao', email: 'asha@example.com', passwordHash: 'unused' },
  });
  const token = sign({ sub: String(user.id) }, process.env.JWT_SECRET!);
  return { user, token };
}

function bookTickets(token: string, eventId: number, tickets: number) {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', `Bearer ${token}`)
    .send({ tickets });
}

describe('Bookings: POST /api/events/:id/book', () => {
  it('should require a token to book tickets', async () => {
    const event = await createEvent();
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 2 })
      .expect(401);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should book tickets and reduce available seats by the requested count', async () => {
    const { token } = await createCustomer();
    const event = await createEvent();

    const response = await bookTickets(token, event.id, 2).expect(201);

    expect(response.body).toMatchObject({ id: expect.any(Number), eventId: event.id, tickets: 2 });
    const updated = await db.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updated.seatsAvailable).toBe(event.seatsAvailable - 2);
  });

  it('should store the booking with user, event, ticket count, total price, timestamp and confirmed status', async () => {
    const { user, token } = await createCustomer();
    const event = await createEvent(12.347);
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
    const { token } = await createCustomer();
    const event = await createEvent(49.95);
    const { body } = await bookTickets(token, event.id, 2).expect(201);
    expect(body.totalPrice).toBe(99.90);

    await db.event.update({ where: { id: event.id }, data: { ticketPrice: 75 } });

    const saved = await db.booking.findUniqueOrThrow({ where: { id: body.id } });
    expect(saved.totalPrice).toBe(99.90);
  });
});
