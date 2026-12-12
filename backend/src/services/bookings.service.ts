import { db } from '../lib/prisma';

export function createBooking(userId: number, eventId: number, tickets: number) {
  return db.$transaction(async (tx) => {
    await tx.event.update({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
    return tx.booking.create({ data: { userId, eventId, tickets } });
  });
}
