import { Router } from 'express';
import { getJourneyHistory } from '../controllers/eventController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/journey/:journeyId', getJourneyHistory);

export default router;
