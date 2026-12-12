import { Router } from 'express';
import { addEvent, addSeats, editEvent, getEvents, removeEvent } from '../controllers/events.controller';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/', getEvents);
router.post('/', requireAdmin, addEvent);
router.put('/:id', requireAdmin, editEvent);
router.delete('/:id', requireAdmin, removeEvent);
router.post('/:id/add-seats', requireAdmin, addSeats);

export default router;
