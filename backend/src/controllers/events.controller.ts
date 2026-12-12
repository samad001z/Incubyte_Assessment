import type { Request, Response } from 'express';
import { createEvent, deleteEvent, incrementSeats, listEvents, updateEvent } from '../services/events.service';
import type { EventDetails } from '../validators/event.validator';

function getEventDetails(req: Request): EventDetails {
  const { eventCode, name, venue, category, date, ticketPrice, seatsAvailable } = req.body;
  return { eventCode, name, venue, category, date, ticketPrice, seatsAvailable };
}

export async function getEvents(_req: Request, res: Response) {
  res.json(await listEvents());
}

export async function searchEvents(req: Request, res: Response) {
  const { name, venue, category, from, to, minPrice, maxPrice } = req.query;
  res.json(await listEvents({
    name: typeof name === 'string' ? name : undefined,
    venue: typeof venue === 'string' ? venue : undefined,
    category: typeof category === 'string' ? category : undefined,
    from: typeof from === 'string' ? new Date(from) : undefined,
    to: typeof to === 'string' ? new Date(to) : undefined,
    minPrice: typeof minPrice === 'string' ? Number(minPrice) : undefined,
    maxPrice: typeof maxPrice === 'string' ? Number(maxPrice) : undefined,
  }));
}

export async function addEvent(req: Request, res: Response) {
  const event = await createEvent(getEventDetails(req));
  res.status(201).json(event);
}

export async function editEvent(req: Request, res: Response) {
  const event = await updateEvent(Number(req.params.id), getEventDetails(req));
  res.json(event);
}

export async function removeEvent(req: Request, res: Response) {
  await deleteEvent(Number(req.params.id));
  res.status(204).end();
}

export async function addSeats(req: Request, res: Response) {
  const event = await incrementSeats(Number(req.params.id), req.body.seats);
  res.json(event);
}
