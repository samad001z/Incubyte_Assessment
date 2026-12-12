import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';

type EventDetails = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  date: string;
  ticketPrice: number;
  seatsAvailable: number;
};

export function createEvent(data: EventDetails) {
  for (const [field, value] of Object.entries(data)) {
    if (value == null || (typeof value === 'string' && !value.trim())) {
      const label = field === 'eventCode' ? 'Event code' : field;
      throw new AppError(400, `${label} is required`);
    }
  }
  return db.event.create({ data });
}

export function listEvents() {
  return db.event.findMany({
    where: { date: { gte: new Date() } },
  });
}
