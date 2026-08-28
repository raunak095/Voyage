import { Router } from 'express';
import { listNotifications, readNotification, readAllNotifications } from '../controllers/notificationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/', listNotifications);
router.put('/:id/read', readNotification);
router.post('/read-all', readAllNotifications);

export default router;
