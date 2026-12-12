import { Prisma } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';

const UNIQUE_CONSTRAINT_ERROR = 'P2002';

type RegistrationDetails = {
  name: string;
  email: string;
  password: string;
};

export async function registerUser({ name, email, password }: RegistrationDetails) {
  if (email === undefined || password === undefined) {
    throw new AppError(400, 'Email and password are required');
  }

  const passwordHash = await hash(password, 10);
  try {
    return await db.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true, role: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === UNIQUE_CONSTRAINT_ERROR &&
      Array.isArray(error.meta?.target) &&
      error.meta.target.includes('email')
    ) {
      throw new AppError(409, 'Email already in use');
    }
    throw error;
  }
}

export async function loginUser(email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await compare(password, user.passwordHash))) {
    throw new AppError(401, 'Invalid credentials');
  }

  return sign({ sub: String(user.id) }, process.env.JWT_SECRET!);
}
