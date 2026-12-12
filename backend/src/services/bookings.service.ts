import { Prisma } from '@prisma/client';
import { db } from '../lib/prisma';
import { validateTicketCount } from '../validators/booking.validator';

const PRICE_DECIMAL_PLACES = 2;

function calculateTotalPrice(ticketPrice: number, tickets: number) {
  return new Prisma.Decimal(ticketPrice).times(tickets).toDecimalPlaces(PRICE_DECIMAL_PLACES);
}

export function createBooking(userId: number, eventId: number, tickets: number) {
  validateTicketCount(tickets);

  return db.$transaction(async (tx) => {
    const event = await tx.event.update({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
      select: { ticketPrice: true },
    });
    const totalPrice = calculateTotalPrice(event.ticketPrice, tickets);
    return tx.booking.create({
      data: { userId, eventId, tickets, totalPrice: totalPrice.toNumber(), bookedAt: new Date() },
    });
  });
}
