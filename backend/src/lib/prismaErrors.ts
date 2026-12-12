import { Prisma } from '@prisma/client';

const UNIQUE_CONSTRAINT_ERROR = 'P2002';

export function isUniqueConstraintError(error: unknown, field: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_ERROR &&
    Array.isArray(error.meta?.target) &&
    error.meta.target.includes(field)
  );
}
