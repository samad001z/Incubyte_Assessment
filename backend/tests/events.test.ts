import request from 'supertest';
import app from '../src/app';

describe('Events: GET /api/events', () => {
  it('should reject fetching events without a token', async () => {
    const response = await request(app).get('/api/events').expect(401);

    expect(response.body.error).toMatch(/\S/);
  });
});
