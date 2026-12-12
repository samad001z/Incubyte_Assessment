import type { Request, Response } from 'express';
import { createEvent, listEvents, updateEvent } from '../services/events.service';

export async function getEvents(_req: Request, res: Response) {
  res.json(await listEvents());
}

export async function addEvent(req: Request, res: Response) {
  const { eventCode, name, venue, category, date, ticketPrice, seatsAvailable } = req.body;
  const event = await createEvent({
    eventCode, name, venue, category, date, ticketPrice, seatsAvailable,
  });
  res.status(201).json(event);
}

export async function editEvent(req: Request, res: Response) {
  const { eventCode, name, venue, category, date, ticketPrice, seatsAvailable } = req.body;
  const event = await updateEvent(Number(req.params.id), {
    eventCode, name, venue, category, date, ticketPrice, seatsAvailable,
  });
  res.json(event);
}
