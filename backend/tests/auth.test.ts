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

    const users = await db.$queryRaw<{ passwordHash: string }[]>`
      SELECT "passwordHash" FROM "User" WHERE email = ${email}
    `;
    expect(users).toHaveLength(1);
    const { passwordHash } = users[0];
    expect(passwordHash).not.toBe(password);
    expect(await compare(password, passwordHash)).toBe(true);
  });
});
