import request from 'supertest';
import app from '../../src/app';
import { createTestUser } from './auth';
import { createTestEvent, eventFixture } from './events';

export function bookTickets(token: string, eventId: number, tickets: number) {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', `Bearer ${token}`)
    .send({ tickets });
}

export function createBookingEvent(ticketPrice = 49.95) {
  return createTestEvent({
    ...eventFixture('Jazz Night', 1),
    eventCode: 'JAZZ-001',
    ticketPrice,
    seatsAvailable: 10,
  });
}

export async function setupBooking(ticketPrice?: number) {
  const { user, token } = await createTestUser('Asha Rao', 'asha@example.com');
  const event = await createBookingEvent(ticketPrice);
  return { user, token, event };
}

export async function setupConfirmedBooking() {
  const { token, event } = await setupBooking();
  const { body: booking } = await bookTickets(token, event.id, 2).expect(201);
  return { token, event, booking };
}
