import 'dotenv/config';
import type { Prisma } from '@prisma/client';
import { createHash } from 'node:crypto';
import { db } from '../src/lib/prisma';

type SearchEvent = {
  entity_id?: string;
  event_id?: string;
  name?: string;
  venue?: { name?: string };
  category?: string;
  start_time_utc?: string;
};

async function seedEvents() {
  const key = process.env.OPENWEBNINJA_API_KEY?.trim();
  if (!key) throw new Error('Set OPENWEBNINJA_API_KEY in backend/.env.');
  const city = process.argv.slice(2).join(' ').trim();
  if (!city) throw new Error('Pass a city, for example npm run seed:events -- Bengaluru');

  const url = new URL('https://api.openwebninja.com/realtime-events-data/search-events');
  url.searchParams.set('query', `events in ${city}`);
  const response = await fetch(url, {
    headers: { 'x-api-key': key },
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`OpenWeb Ninja returned HTTP ${response.status}`);
  const { data } = await response.json() as { data: SearchEvent[] };
  if (!Array.isArray(data)) throw new Error('Expected an array of events from OpenWeb Ninja.');

  const events: Prisma.EventCreateInput[] = [];
  for (const item of data) {
    const id = item.entity_id || item.event_id;
    const name = item.name?.trim();
    const venue = item.venue?.name?.trim();
    if (!id || !name || !venue || !item.start_time_utc) continue;
    const utc = item.start_time_utc.trim().replace(' ', 'T');
    const date = new Date(/Z$|[+-]\d\d:?\d\d$/i.test(utc) ? utc : utc + 'Z');
    if (!(date.getTime() > Date.now())) continue;

    const eventCode = 'OWN-' + createHash('sha256').update(id).digest('hex').slice(0, 16);
    events.push({
      eventCode, name, venue, date,
      category: item.category?.trim() || 'Other',
      // Local demo values only. These are not the organizer's prices or inventory.
      ticketPrice: 499,
      seatsAvailable: 50,
    });
  }

  const added = await db.$transaction(async (tx) => {
    let count = 0;
    for (const event of events) {
      const where = { eventCode: event.eventCode };
      if (await tx.event.findUnique({ where })) continue;
      await tx.event.create({ data: event });
      count++;
    }
    return count;
  });
  console.log(`Added ${added} upcoming events from ${data.length} results. Demo price INR 499, 50 seats each.`);
}

seedEvents()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
