import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import { db } from './database';

function createEvent() {
  return db.event.create({
    data: {
      eventCode: 'JAZZ-001',
      name: 'Jazz Night',
      venue: 'City Auditorium',
      category: 'concert',
      date: new Date(Date.now() + 86_400_000),
      ticketPrice: 49.95,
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
});
