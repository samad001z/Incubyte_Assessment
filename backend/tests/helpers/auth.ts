import { sign } from 'jsonwebtoken';
import { db } from '../database';

export function createToken(userId: number) {
  return sign({ sub: String(userId) }, process.env.JWT_SECRET!);
}

export async function createTestUser(name: string, email: string, role = 'USER') {
  const user = await db.user.create({
    data: { name, email, role, passwordHash: 'unused' },
  });
  return { user, token: createToken(user.id) };
}

export async function createAdminToken() {
  const { token } = await createTestUser('Event Admin', 'admin@example.com', 'ADMIN');
  return token;
}

export async function createUserToken() {
  const { token } = await createTestUser('Event Attendee', 'attendee@example.com');
  return token;
}
