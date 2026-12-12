import type { RequestHandler } from 'express';
import { verify } from 'jsonwebtoken';
import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: number;
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.get('Authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    throw new AppError(401, 'Authentication token required');
  }

  try {
    const claims = verify(token, process.env.JWT_SECRET!);
    req.userId = typeof claims === 'string' ? undefined : Number(claims.sub);
  } catch {
    throw new AppError(401, 'Invalid authentication token');
  }

  if (!Number.isSafeInteger(req.userId)) {
    throw new AppError(401, 'Invalid authentication token');
  }
  next();
};

export const requireAdmin: RequestHandler = async (req, _res, next) => {
  const user = await db.user.findUnique({
    where: { id: req.userId! },
    select: { role: true },
  });
  if (user?.role !== 'ADMIN') {
    throw new AppError(403, 'Admin access required');
  }

  next();
};
