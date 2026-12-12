import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';
import { isUniqueConstraintError } from '../lib/prismaErrors';
import { type EventDetails, validateEventDetails } from '../validators/event.validator';

export async function createEvent(data: EventDetails) {
  validateEventDetails(data);
  try {
    return await db.event.create({ data });
  } catch (error) {
    if (isUniqueConstraintError(error, 'eventCode')) {
      throw new AppError(409, 'Event code already in use');
    }
    throw error;
  }
}

export async function updateEvent(id: number, data: EventDetails) {
  try {
    return await db.event.update({ where: { id }, data });
  } catch (error) {
    if (isUniqueConstraintError(error, 'eventCode')) {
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
