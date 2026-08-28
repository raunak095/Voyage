import { Router } from 'express';
import { createBooking, getBooking, updateBooking } from '../controllers/bookingController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createBooking);
router.get('/:id', getBooking);
router.put('/:id', updateBooking);

export default router;
