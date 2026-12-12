import type { Request, Response } from 'express';
import { cancelBooking, createBooking, listUserBookings } from '../services/bookings.service';

export async function cancelMyBooking(req: Request, res: Response) {
  res.json(await cancelBooking(req.userId!, Number(req.params.id)));
}

export async function getMyBookings(req: Request, res: Response) {
  res.json(await listUserBookings(req.userId!));
}

export async function bookTickets(req: Request, res: Response) {
  const booking = await createBooking(req.userId!, Number(req.params.id), req.body.tickets);
  res.status(201).json(booking);
}
