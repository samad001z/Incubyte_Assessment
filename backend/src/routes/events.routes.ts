import { Router } from 'express';
import { addEvent, getEvents } from '../controllers/events.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/', getEvents);
router.post('/', addEvent);

export default router;
