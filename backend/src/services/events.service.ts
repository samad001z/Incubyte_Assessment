import { Prisma } from '@prisma/client';
import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';

const UNIQUE_CONSTRAINT_ERROR = 'P2002';

type EventDetails = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  date: string;
  ticketPrice: number;
  seatsAvailable: number;
};

export async function createEvent(data: EventDetails) {
  for (const [field, value] of Object.entries(data)) {
    if (value == null || (typeof value === 'string' && !value.trim())) {
      const label = field === 'eventCode' ? 'Event code' : field;
      throw new AppError(400, `${label} is required`);
    }
  }
  try {
    return await db.event.create({ data });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === UNIQUE_CONSTRAINT_ERROR &&
      Array.isArray(error.meta?.target) &&
      error.meta.target.includes('eventCode')
    ) {
      throw new AppError(409, 'Event code already in use');
    }
    throw error;
  }
}

export function listEvents() {
  return db.event.findMany({
    where: { date: { gte: new Date() } },
  });
}
