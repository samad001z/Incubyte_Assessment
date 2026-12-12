import { Router } from 'express';
import { bookTickets } from '../controllers/bookings.controller';
import { addEvent, addSeats, editEvent, getEvents, removeEvent, searchEvents } from '../controllers/events.controller';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/', getEvents);
router.get('/search', searchEvents);
router.post('/', requireAdmin, addEvent);
router.put('/:id', requireAdmin, editEvent);
router.delete('/:id', requireAdmin, removeEvent);
router.post('/:id/add-seats', requireAdmin, addSeats);
router.post('/:id/book', bookTickets);

export default router;
