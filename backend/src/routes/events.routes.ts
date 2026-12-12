import { Router } from 'express';
import { getEvents } from '../controllers/events.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);
router.get('/', getEvents);

export default router;
