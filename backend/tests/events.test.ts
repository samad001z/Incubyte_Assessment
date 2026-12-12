import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';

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
});
