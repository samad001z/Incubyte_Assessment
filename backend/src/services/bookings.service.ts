import { Prisma } from '@prisma/client';
import { db } from '../lib/prisma';

export function createBooking(userId: number, eventId: number, tickets: number) {
  return db.$transaction(async (tx) => {
    const event = await tx.event.update({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
      select: { ticketPrice: true },
    });
    const totalPrice = new Prisma.Decimal(event.ticketPrice).times(tickets).toDecimalPlaces(2);
    return tx.booking.create({
      data: { userId, eventId, tickets, totalPrice: totalPrice.toNumber(), bookedAt: new Date() },
    });
  });
}
