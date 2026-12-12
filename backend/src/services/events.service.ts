import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';
import {
  isForeignKeyConstraintError,
  isRecordNotFoundError,
  isUniqueConstraintError,
} from '../lib/prismaErrors';
import { type EventDetails, validateEventDetails } from '../validators/event.validator';

function handleEventNotFound(error: unknown): void {
  if (isRecordNotFoundError(error)) {
    throw new AppError(404, 'Event not found');
  }
}

function handleEventCodeConflict(error: unknown): never {
  if (isUniqueConstraintError(error, 'eventCode')) {
    throw new AppError(409, 'Event code already in use');
  }
  throw error;
}

export async function createEvent(data: EventDetails) {
  validateEventDetails(data);
  try {
    return await db.event.create({ data });
  } catch (error) {
    handleEventCodeConflict(error);
  }
}

export async function updateEvent(id: number, data: EventDetails) {
  try {
    return await db.event.update({ where: { id }, data });
  } catch (error) {
    handleEventNotFound(error);
    handleEventCodeConflict(error);
  }
}

export async function deleteEvent(id: number) {
  try {
    return await db.event.delete({ where: { id } });
  } catch (error) {
    handleEventNotFound(error);
    if (isForeignKeyConstraintError(error)) {
      throw new AppError(409, 'Cannot delete an event that has bookings');
    }
    throw error;
  }
}

export async function incrementSeats(id: number, seats: number) {
  if (!Number.isInteger(seats) || seats <= 0) {
    throw new AppError(400, 'Seats must be a positive integer');
  }

  try {
    return await db.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  } catch (error) {
    handleEventNotFound(error);
    throw error;
  }
}

type EventFilters = {
  name?: string;
  venue?: string;
  category?: string;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
};

export function listEvents(filters: EventFilters = {}) {
  const { name, venue, category, from, to, minPrice, maxPrice } = filters;
  const now = new Date();
  return db.event.findMany({
    where: {
      date: { gte: from && from > now ? from : now, lte: to },
      ticketPrice: { gte: minPrice, lte: maxPrice },
      name: name ? { contains: name } : undefined,
      venue: venue ? { contains: venue } : undefined,
      category,
    },
  });
}
