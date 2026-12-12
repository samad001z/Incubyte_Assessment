import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';

type EventDetails = {
  eventCode: string;
  name: string;
  venue?: string;
  category?: string;
  date: string;
  ticketPrice?: number;
  seatsAvailable?: number;
};

export function createEvent(data: EventDetails) {
  if (!data.eventCode?.trim()) {
    throw new AppError(400, 'Event code is required');
  }
  return db.event.create({ data });
}

export function listEvents() {
  return db.event.findMany({
    where: { date: { gte: new Date() } },
  });
}
