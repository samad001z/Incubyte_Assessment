import { db } from '../lib/prisma';

export function listEvents() {
  return db.event.findMany({
    where: { date: { gte: new Date() } },
  });
}
