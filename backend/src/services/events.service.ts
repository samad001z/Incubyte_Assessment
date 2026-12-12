import { db } from '../lib/prisma';

export function createEvent(data: { eventCode: string; name: string; date: string }) {
  return db.event.create({ data });
}

export function listEvents() {
  return db.event.findMany({
    where: { date: { gte: new Date() } },
  });
}
