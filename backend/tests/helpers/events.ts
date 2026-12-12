import { randomUUID } from 'node:crypto';
import type { EventDetails } from '../../src/validators/event.validator';
import { db } from '../database';

export function daysFromNow(days: number) {
  const dayMs = 24 * 60 * 60 * 1000;
  return new Date(Date.now() + days * dayMs).toISOString();
}

export function eventFixture(name: string, days: number) {
  return {
    eventCode: randomUUID(),
    name,
    venue: 'City Auditorium',
    category: 'concert',
    date: daysFromNow(days),
    ticketPrice: 499.5,
    seatsAvailable: 120,
  };
}

export function createTestEvent(data: EventDetails = eventFixture('Jazz Night', 7)) {
  return db.event.create({ data });
}

export function getAvailableSeats(eventId: number) {
  return db.event.findUniqueOrThrow({
    where: { id: eventId },
    select: { seatsAvailable: true },
  });
}
