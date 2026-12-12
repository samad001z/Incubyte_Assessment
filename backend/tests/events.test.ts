import { randomUUID } from 'node:crypto';
import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import type { EventDetails } from '../src/validators/event.validator';
import { db } from './database';

function createToken(userId: number) {
  return sign({ sub: String(userId) }, process.env.JWT_SECRET!);
}

async function createAdminToken() {
  const admin = await db.user.create({
    data: {
      name: 'Event Admin',
      email: 'admin@example.com',
      passwordHash: 'unused',
      role: 'ADMIN',
    },
  });
  return createToken(admin.id);
}

async function createUserToken() {
  const user = await db.user.create({
    data: {
      name: 'Event Attendee',
      email: 'attendee@example.com',
      passwordHash: 'unused',
      role: 'USER',
    },
  });
  return createToken(user.id);
}

function daysFromNow(days: number) {
  const dayMs = 24 * 60 * 60 * 1000;
  return new Date(Date.now() + days * dayMs).toISOString();
}

function eventFixture(name: string, days: number) {
  return {
    eventCode: randomUUID(),
    name,
    venue: 'City Auditorium',
    category: 'concert',
    date: daysFromNow(days),
    ticketPrice: 499.5,
    seatsAvailable: 120,
  };
}

function createTestEvent(data: EventDetails = eventFixture('Jazz Night', 7)) {
  return db.event.create({ data });
}

function fetchEvents(token: string) {
  return request(app).get('/api/events').set('Authorization', `Bearer ${token}`);
}

function postEvent(token: string, event: Partial<EventDetails>) {
  return request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send(event);
}

function putEvent(token: string, id: number, event: EventDetails) {
  return request(app)
    .put(`/api/events/${id}`)
    .set('Authorization', `Bearer ${token}`)
    .send(event);
}

function deleteEvent(token: string, id: number) {
  return request(app)
    .delete(`/api/events/${id}`)
    .set('Authorization', `Bearer ${token}`);
}

function addSeats(token: string, id: number, seats: number) {
  return request(app)
    .post(`/api/events/${id}/add-seats`)
    .set('Authorization', `Bearer ${token}`)
    .send({ seats });
}

describe('Events: GET /api/events', () => {
  it('should reject fetching events without a token', async () => {
    const response = await request(app).get('/api/events').expect(401);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should reject fetching events with an invalid token', async () => {
    const token = sign({ sub: '1' }, 'wrong-signing-key');

    const response = await fetchEvents(token).expect(401);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should return a list of all upcoming events', async () => {
    const token = createToken(1);

    await fetchEvents(token).expect(200, []);

    await db.event.createMany({
      data: [eventFixture('Jazz Night', 1), eventFixture('Comedy Night', 7)],
    });

    const response = await fetchEvents(token).expect(200);
    expect(response.body).toHaveLength(2);
    expect(response.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'Jazz Night' }),
      expect.objectContaining({ name: 'Comedy Night' }),
    ]));
  });

  it('should not return events that have already passed', async () => {
    const token = createToken(1);
    await db.event.createMany({
      data: [eventFixture('Past Concert', -1), eventFixture('Upcoming Concert', 1)],
    });

    const response = await fetchEvents(token).expect(200);

    expect(response.body).toEqual([
      expect.objectContaining({ name: 'Upcoming Concert' }),
    ]);
  });
});

describe('Events: GET /api/events/search', () => {
  type SearchQuery = Record<string, string | number>;

  function searchEvents(token: string, query: SearchQuery) {
    return request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${token}`)
      .query(query);
  }

  async function searchNames(query: SearchQuery, userToken?: string) {
    const token = userToken ?? await createUserToken();
    const response = await searchEvents(token, query).expect(200);

    return response.body.map((event: EventDetails) => event.name).sort();
  }

  it('should search events by venue', async () => {
    await createTestEvent({ ...eventFixture('Jazz Night', 7), venue: 'City Auditorium' });
    await createTestEvent({ ...eventFixture('Comedy Night', 7), venue: 'Grand Theatre' });
    await createTestEvent({ ...eventFixture('Past Concert', -1), venue: 'City Auditorium' });

    expect(await searchNames({ venue: 'city' })).toEqual(['Jazz Night']);
  });

  it('should filter events by category', async () => {
    await createTestEvent({ ...eventFixture('Jazz Night', 7), category: 'concert' });
    await createTestEvent({ ...eventFixture('Stand Up', 7), category: 'comedy' });
    await createTestEvent({ ...eventFixture('Past Concert', -1), category: 'concert' });

    expect(await searchNames({ category: 'concert' })).toEqual(['Jazz Night']);
  });

  it('should filter events by date range', async () => {
    const token = await createUserToken();
    const from = daysFromNow(3);
    const to = daysFromNow(7);
    await createTestEvent(eventFixture('Past', -1));
    await createTestEvent(eventFixture('Before', 1));
    await createTestEvent({ ...eventFixture('First', 3), date: from });
    await createTestEvent(eventFixture('Middle', 5));
    await createTestEvent({ ...eventFixture('Last', 7), date: to });
    await createTestEvent(eventFixture('After', 9));

    expect(await searchNames({ from, to }, token)).toEqual(['First', 'Last', 'Middle']);
    expect(await searchNames({ from: daysFromNow(-2), to }, token)).toEqual([
      'Before', 'First', 'Last', 'Middle',
    ]);
  });

  it('should filter events by price range', async () => {
    await db.event.createMany({
      data: [
        { ...eventFixture('Below', 7), ticketPrice: 99.99 },
        { ...eventFixture('Minimum', 7), ticketPrice: 100 },
        { ...eventFixture('Middle', 7), ticketPrice: 150 },
        { ...eventFixture('Maximum', 7), ticketPrice: 200.5 },
        { ...eventFixture('Above', 7), ticketPrice: 200.51 },
        { ...eventFixture('Past', -1), ticketPrice: 150 },
      ],
    });

    expect(await searchNames({ minPrice: 100, maxPrice: 200.5 })).toEqual([
      'Maximum', 'Middle', 'Minimum',
    ]);
  });

  it('should search events by name', async () => {
    const token = await createUserToken();
    const first = await createTestEvent(eventFixture('Jazz Night', 7));
    const second = await createTestEvent(eventFixture('Sunday Jazz', 14));
    await createTestEvent(eventFixture('Comedy Night', 7));

    const response = await searchEvents(token, { name: 'Jazz' }).expect(200);

    expect(response.body).toHaveLength(2);
    expect(response.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: first.id, name: first.name }),
      expect.objectContaining({ id: second.id, name: second.name }),
    ]));
  });
});

describe('Events: POST /api/events (admin only)', () => {
  function concertDetails() {
    const { eventCode: _code, ...details } = eventFixture('Jazz Night', 7);
    return details;
  }

  it('should save all event details when admin creates an event', async () => {
    const token = await createAdminToken();
    const event = { eventCode: 'JAZZ-007', ...concertDetails() };

    const response = await postEvent(token, event).expect(201);

    expect(response.body).toMatchObject({ id: expect.any(Number), ...event });
    const saved = await db.event.findUnique({ where: { id: response.body.id } });
    expect(saved).toMatchObject({ ...event, date: new Date(event.date) });
  });

  it('should reject event creation without an event code', async () => {
    const token = await createAdminToken();

    const response = await postEvent(token, concertDetails()).expect(400);

    expect(response.body.error).toMatch(/\S/);
    expect(await db.event.count()).toBe(0);
  });

  it.each(['name', 'venue', 'category', 'date', 'ticketPrice', 'seatsAvailable'])(
    'should reject creating an event without %s',
    async (field) => {
      const token = await createAdminToken();
      const event = { ...concertDetails(), eventCode: 'JAZZ-007' };

      const response = await postEvent(token, { ...event, [field]: undefined }).expect(400);

      expect(response.body.error).toMatch(/\S/);
      expect(await db.event.count()).toBe(0);
    },
  );

  it('should allow admin to add a new event with a unique event code', async () => {
    const token = await createAdminToken();
    const event = { ...eventFixture('Jazz Night', 1), eventCode: 'JAZZ-001' };

    const response = await postEvent(token, event).expect(201);

    expect(response.body).toMatchObject({ id: expect.any(Number), ...event });
    const saved = await db.event.findUnique({ where: { id: response.body.id } });
    expect(saved).toMatchObject({ ...event, date: new Date(event.date) });
  });

  it('should reject adding an event with a duplicate event code', async () => {
    const token = await createAdminToken();
    const event = { ...concertDetails(), eventCode: 'JAZZ-007' };
    const original = await createTestEvent(event);

    const response = await postEvent(token, { ...event, name: 'Another Concert' }).expect(409);

    expect(response.body).toEqual({ error: 'Event code already in use' });
    expect(await db.event.findMany()).toEqual([original]);
  });

  it('should block a non-admin user from creating an event', async () => {
    const token = await createUserToken();
    const event = eventFixture('Jazz Night', 7);

    const response = await postEvent(token, event).expect(403);

    expect(response.body.error).toMatch(/\S/);
    expect(await db.event.count()).toBe(0);
  });
});

describe('Events: PUT /api/events/:id (admin only)', () => {
  it('should allow admin to update details of an existing event', async () => {
    const token = await createAdminToken();
    const original = await createTestEvent();
    const updated = {
      eventCode: 'COMEDY-002',
      name: 'Comedy Night',
      venue: 'Grand Theatre',
      category: 'comedy',
      date: daysFromNow(14),
      ticketPrice: 350,
      seatsAvailable: 200,
    };

    const response = await putEvent(token, original.id, updated).expect(200);

    expect(response.body).toMatchObject({ id: original.id, ...updated });
    expect(await db.event.findMany()).toEqual([
      { id: original.id, ...updated, date: new Date(updated.date) },
    ]);
  });

  it('should reject updating an event code to one that already exists', async () => {
    const token = await createAdminToken();
    const details = eventFixture('Jazz Night', 7);
    const original = await createTestEvent(details);
    const other = await createTestEvent(eventFixture('Comedy Night', 14));

    const response = await putEvent(token, original.id, {
      ...details,
      eventCode: other.eventCode,
    }).expect(409);

    expect(response.body).toEqual({ error: 'Event code already in use' });
    const saved = await db.event.findMany({ orderBy: { id: 'asc' } });
    expect(saved).toEqual([original, other]);
  });

  it('should return 404 when updating a non-existent event', async () => {
    const token = await createAdminToken();
    const missingId = 1;
    const event = eventFixture('Jazz Night', 7);

    const response = await putEvent(token, missingId, event).expect(404);

    expect(response.body).toEqual({ error: 'Event not found' });
    expect(await db.event.count()).toBe(0);
  });

  it('should block a non-admin user from updating an event', async () => {
    const token = await createUserToken();
    const details = eventFixture('Jazz Night', 7);
    const original = await createTestEvent(details);

    const response = await putEvent(token, original.id, {
      ...details,
      name: 'Unauthorized Update',
    }).expect(403);

    expect(response.body.error).toMatch(/\S/);
    expect(await db.event.findUnique({ where: { id: original.id } })).toEqual(original);
  });
});

describe('Events: DELETE /api/events/:id (admin only)', () => {
  it('should allow admin to delete an event', async () => {
    const token = await createAdminToken();
    const event = await createTestEvent();
    const other = await createTestEvent(eventFixture('Comedy Night', 14));

    await deleteEvent(token, event.id).expect(204);

    expect(await db.event.findMany()).toEqual([other]);
  });

  it('should return 404 when deleting a non-existent event', async () => {
    const token = await createAdminToken();
    const missingId = 1;

    const response = await deleteEvent(token, missingId).expect(404);

    expect(response.body).toEqual({ error: 'Event not found' });
  });

  it('should block a non-admin user from deleting an event', async () => {
    const token = await createUserToken();
    const event = await createTestEvent();

    const response = await deleteEvent(token, event.id).expect(403);

    expect(response.body.error).toMatch(/\S/);
    expect(await db.event.findUnique({ where: { id: event.id } })).toEqual(event);
  });
});

describe('Events: POST /api/events/:id/add-seats (admin only)', () => {
  it('should allow admin to add seats to an event', async () => {
    const token = await createAdminToken();
    const event = await createTestEvent();

    const response = await addSeats(token, event.id, 50).expect(200);

    const updated = { ...event, seatsAvailable: event.seatsAvailable + 50 };
    expect(response.body).toEqual({ ...updated, date: updated.date.toISOString() });
    expect(await db.event.findUnique({ where: { id: event.id } })).toEqual(updated);
  });

  it.each([0, -5, 2.5])('should reject adding %s seats', async (seats) => {
    const token = await createAdminToken();
    const event = await createTestEvent();

    const response = await addSeats(token, event.id, seats).expect(400);

    expect(response.body.error).toMatch(/\S/);
    const saved = await db.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(saved.seatsAvailable).toBe(event.seatsAvailable);
  });

  it('should block a non-admin user from adding seats', async () => {
    const token = await createUserToken();
    const event = await createTestEvent();

    const response = await addSeats(token, event.id, 50).expect(403);

    expect(response.body.error).toMatch(/\S/);
    const saved = await db.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(saved.seatsAvailable).toBe(event.seatsAvailable);
  });

  it('should return 404 when adding seats to a non-existent event', async () => {
    const token = await createAdminToken();
    const missingId = 1;

    const response = await addSeats(token, missingId, 50).expect(404);

    expect(response.body).toEqual({ error: 'Event not found' });
    expect(await db.event.count()).toBe(0);
  });
});
