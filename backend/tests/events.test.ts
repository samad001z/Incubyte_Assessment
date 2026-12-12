import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import { db } from './database';

describe('Events: GET /api/events', () => {
  it('should reject fetching events without a token', async () => {
    const response = await request(app).get('/api/events').expect(401);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should reject fetching events with an invalid token', async () => {
    const token = sign({ sub: '1' }, 'wrong-signing-key');

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);

    expect(response.body.error).toMatch(/\S/);
  });

  it('should return a list of all upcoming events', async () => {
    const token = sign({ sub: '1' }, process.env.JWT_SECRET!);
    const fetchEvents = () =>
      request(app).get('/api/events').set('Authorization', `Bearer ${token}`);

    await fetchEvents().expect(200, []);

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.$executeRaw`
      INSERT INTO "Event" ("name", "date")
      VALUES ('Jazz Night', ${tomorrow}), ('Comedy Night', ${nextWeek})
    `;

    const response = await fetchEvents().expect(200);
    expect(response.body).toHaveLength(2);
    expect(response.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'Jazz Night' }),
      expect.objectContaining({ name: 'Comedy Night' }),
    ]));
  });

  it('should not return events that have already passed', async () => {
    const token = sign({ sub: '1' }, process.env.JWT_SECRET!);
    const day = 24 * 60 * 60 * 1000;
    const now = Date.now();
    await db.event.createMany({
      data: [
        { name: 'Past Concert', date: new Date(now - day) },
        { name: 'Upcoming Concert', date: new Date(now + day) },
      ],
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual([
      expect.objectContaining({ name: 'Upcoming Concert' }),
    ]);
  });
});

describe('Events: POST /api/events (admin only)', () => {
  it('should allow admin to add a new event with a unique event code', async () => {
    const admin = await db.user.create({
      data: {
        name: 'Event Admin',
        email: 'admin@example.com',
        passwordHash: 'unused',
        role: 'ADMIN',
      },
    });
    const token = sign({ sub: String(admin.id) }, process.env.JWT_SECRET!);
    const event = {
      eventCode: 'JAZZ-001',
      name: 'Jazz Night',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(event)
      .expect(201);

    expect(response.body).toMatchObject({ id: expect.any(Number), ...event });
    const saved = await db.event.findUnique({ where: { id: response.body.id } });
    expect(saved).toMatchObject({ ...event, date: new Date(event.date) });
  });
});
