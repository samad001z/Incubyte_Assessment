import { compare } from 'bcryptjs';
import request from 'supertest';
import app from '../src/app';
import { db } from './database';

describe('Auth: POST /api/auth/register', () => {
  it('should register a new user with valid details', async () => {
    const name = 'Asha Rao';
    const email = 'asha@example.com';
    const password = 'TicketPass!42';

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name, email, password })
      .expect(201);

    expect(response.body).toMatchObject({
      id: expect.anything(),
      name,
      email,
      role: 'USER',
    });
    expect(response.body).not.toHaveProperty('password');
    expect(response.body).not.toHaveProperty('passwordHash');

    const user = await db.user.findUnique({ where: { email } });
    expect(await db.user.count({ where: { email } })).toBe(1);
    const { passwordHash } = user!;
    expect(passwordHash).not.toBe(password);
    expect(await compare(password, passwordHash)).toBe(true);
  });

  it('should reject registration if email is already in use', async () => {
    const email = 'asha@example.com';

    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha Rao', email, password: 'TicketPass!42' })
      .expect(201);

    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dev Patel', email, password: 'AnotherPass!73' })
      .expect(409);

    expect(await db.user.count({ where: { email } })).toBe(1);
  });
});
