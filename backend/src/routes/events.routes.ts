import { Router } from 'express';
import { AppError } from '../lib/AppError';

const router = Router();

router.get('/', (req, _res, next) => {
  const authorization = req.get('Authorization');
  if (!authorization || !/^Bearer\s+\S+/i.test(authorization)) {
    throw new AppError(401, 'Authentication token required');
  }
  next();
});

export default router;
