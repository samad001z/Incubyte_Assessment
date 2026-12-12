import { Prisma } from '@prisma/client';

const UNIQUE_CONSTRAINT_ERROR = 'P2002';
const FOREIGN_KEY_CONSTRAINT_ERROR = 'P2003';
const RECORD_NOT_FOUND = 'P2025';

export function isForeignKeyConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === FOREIGN_KEY_CONSTRAINT_ERROR;
}

export function isRecordNotFoundError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === RECORD_NOT_FOUND;
}

export function isUniqueConstraintError(error: unknown, field: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_ERROR &&
    Array.isArray(error.meta?.target) &&
    error.meta.target.includes(field)
  );
}
