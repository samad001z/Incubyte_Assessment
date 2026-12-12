import { Router } from 'express';
import { verify } from 'jsonwebtoken';
import { AppError } from '../lib/AppError';

const router = Router();

router.get('/', (req, _res, next) => {
  const token = req.get('Authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    throw new AppError(401, 'Authentication token required');
  }

  try {
    verify(token, process.env.JWT_SECRET!);
  } catch {
    throw new AppError(401, 'Invalid authentication token');
  }

  next();
});

export default router;
