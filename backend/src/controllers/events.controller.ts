import type { Request, Response } from 'express';
import { createEvent, listEvents } from '../services/events.service';

export async function getEvents(_req: Request, res: Response) {
  res.json(await listEvents());
}

export async function addEvent(req: Request, res: Response) {
  const { eventCode, name, date } = req.body;
  const event = await createEvent({ eventCode, name, date });
  res.status(201).json(event);
}
