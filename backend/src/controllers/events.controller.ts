import type { Request, Response } from 'express';
import { listEvents } from '../services/events.service';

export async function getEvents(_req: Request, res: Response) {
  res.json(await listEvents());
}
