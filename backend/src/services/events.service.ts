import { db } from '../lib/prisma';

export function listEvents() {
  return db.event.findMany();
}
