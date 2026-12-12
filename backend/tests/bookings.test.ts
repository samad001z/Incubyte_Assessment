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

describe('Bookings: POST /api/events/:id/book', () => {
  it('should require a token to book tickets', async () => {
    const event = await createEvent();
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 2 })
      .expect(401);

    expect(response.body.error).toMatch(/\S/);
  });
});
