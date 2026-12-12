import { compare } from 'bcryptjs';
import { decode, verify } from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import { db } from './database';
import { createTestUser } from './helpers/auth';

const name = 'Asha Rao';
const email = 'asha@example.com';
const password = 'TicketPass!42';

function registerValidUser() {
  return request(app)
    .post('/api/auth/register')
    .send({ name, email, password })
    .expect(201);
}

describe('Auth: POST /api/auth/register', () => {
  it('should register a new user with valid details', async () => {
    const response = await registerValidUser();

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
    await registerValidUser();

    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dev Patel', email, password: 'AnotherPass!73' })
      .expect(409);

    expect(await db.user.count({ where: { email } })).toBe(1);
  });

  it('should return a clear error message in the response body when registration is rejected', async () => {
    await registerValidUser();

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name, email, password })
      .expect(409);

    expect(response.body).toEqual({ error: 'Email already in use' });
  });

  it.each([
    { missing: 'email', body: { name, password } },
    { missing: 'password', body: { name, email } },
  ])('should reject registration with missing $missing', async ({ body }) => {
    const response = await request(app).post('/api/auth/register').send(body);

    expect(await db.user.count()).toBe(0);
    expect(response.status).toBe(400);
  });
});

describe('Auth: GET /api/auth/me', () => {
  it('should return the logged-in user', async () => {
    await createTestUser('Other User', 'other@example.com');
    const { user, token } = await createTestUser(name, email, 'ADMIN');

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual({ id: user.id, name, email, role: user.role });
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('should reject requests without a token', async () => {
    const response = await request(app).get('/api/auth/me').expect(401);
    expect(response.body.error).toMatch(/\S/);
  });
});

describe('Auth: POST /api/auth/login', () => {
  it('should authenticate an existing user and return a JWT token', async () => {
    const registered = await registerValidUser();

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    const { token } = response.body;
    expect(token).toEqual(expect.any(String));
    const claims = verify(token, process.env.JWT_SECRET!);
    expect(claims).toMatchObject({ sub: String(registered.body.id) });
  });

  it('login token should expire after 1 day', async () => {
    await registerValidUser();
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    const claims = decode(response.body.token, { json: true });
    expect(claims?.iat).toEqual(expect.any(Number));
    expect(claims?.exp).toEqual(expect.any(Number));
    expect(claims?.exp).toBeCloseTo(claims!.iat! + 24 * 60 * 60, 0);
  });

  it('should reject login with a wrong password', async () => {
    await registerValidUser();

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'WrongPassword!42' })
      .expect(401);

    expect(response.body).not.toHaveProperty('token');
  });

  it('should reject login for an email that does not exist', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown@example.com', password })
      .expect(401);

    expect(response.body).not.toHaveProperty('token');
  });
});
