import { hash } from 'bcryptjs';
import { db } from '../lib/prisma';

type RegistrationDetails = {
  name: string;
  email: string;
  password: string;
};

export async function registerUser({ name, email, password }: RegistrationDetails) {
  const passwordHash = await hash(password, 10);
  return db.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, role: true },
  });
}
