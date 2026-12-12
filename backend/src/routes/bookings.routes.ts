import { Router } from 'express';
import { cancelMyBooking, getMyBookings } from '../controllers/bookings.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/me', getMyBookings);
router.post('/:id/cancel', cancelMyBooking);

export default router;
