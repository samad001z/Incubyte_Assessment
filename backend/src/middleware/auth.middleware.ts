import type { RequestHandler } from 'express';
import { verify } from 'jsonwebtoken';
import { AppError } from '../lib/AppError';
import { db } from '../lib/prisma';

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.get('Authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    throw new AppError(401, 'Authentication token required');
  }

  try {
    const claims = verify(token, process.env.JWT_SECRET!);
    if (typeof claims !== 'string') {
      res.locals.userId = Number(claims.sub);
    }
  } catch {
    throw new AppError(401, 'Invalid authentication token');
  }

  next();
};

export const requireAdmin: RequestHandler = async (_req, res, next) => {
  const userId = res.locals.userId;
  if (!Number.isSafeInteger(userId)) {
    throw new AppError(401, 'Invalid authentication token');
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (user?.role !== 'ADMIN') {
    throw new AppError(403, 'Admin access required');
  }

  next();
};
