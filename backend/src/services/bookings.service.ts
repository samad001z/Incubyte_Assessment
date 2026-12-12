import { Prisma } from '@prisma/client';
import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';
import { validateTicketCount } from '../validators/booking.validator';

const PRICE_DECIMAL_PLACES = 2;

function calculateTotalPrice(ticketPrice: number, tickets: number) {
  return new Prisma.Decimal(ticketPrice).times(tickets).toDecimalPlaces(PRICE_DECIMAL_PLACES);
}

async function getBookableEvent(tx: Prisma.TransactionClient, eventId: number) {
  const event = await tx.event.findUnique({
    where: { id: eventId },
    select: { ticketPrice: true, date: true },
  });
  if (!event) {
    throw new AppError(404, 'Event not found');
  }
  if (event.date < new Date()) {
    throw new AppError(400, 'Cannot book tickets for a past event');
  }
  return event;
}

export function listUserBookings(userId: number) {
  return db.booking.findMany({
    where: { userId },
    orderBy: { bookedAt: 'desc' },
    include: { event: { select: { name: true, venue: true, date: true } } },
  });
}

export function cancelBooking(userId: number, id: number) {
  return db.$transaction(async (tx) => {
    const result = await tx.booking.findUnique({
      where: { id },
      include: { event: { select: { date: true } } },
    });
    if (!result) {
      throw new AppError(404, 'Booking not found');
    }
    const { event, ...booking } = result;
    if (booking.userId !== userId) {
      throw new AppError(403, 'You can only cancel your own bookings');
    }
    if (event.date <= new Date()) {
      throw new AppError(400, 'Cannot cancel after the event has started');
    }
    const { count } = await tx.booking.updateMany({
      where: { id, status: 'CONFIRMED' },
      data: { status: 'CANCELLED' },
    });
    if (count === 0) {
      throw new AppError(400, 'Booking is already cancelled');
    }
    await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });
    return { ...booking, status: 'CANCELLED' };
  });
}

export function createBooking(userId: number, eventId: number, tickets: number) {
  validateTicketCount(tickets);

  return db.$transaction(async (tx) => {
    const event = await getBookableEvent(tx, eventId);

    const { count } = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
    if (count === 0) {
      throw new AppError(400, 'Not enough seats available');
    }

    const totalPrice = calculateTotalPrice(event.ticketPrice, tickets);
    return tx.booking.create({
      data: { userId, eventId, tickets, totalPrice: totalPrice.toNumber(), bookedAt: new Date() },
    });
  });
}
