import request from 'supertest';
import app from '../src/app';

test('GET /api/health returns 200', async () => {
  await request(app).get('/api/health').expect(200);
});
