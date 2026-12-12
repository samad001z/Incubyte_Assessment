import { Router } from 'express';
import { getMyBookings } from '../controllers/bookings.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/me', getMyBookings);

export default router;
