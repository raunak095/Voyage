import { Router } from 'express';
import { createSegment, updateSegment, deleteSegment } from '../controllers/segmentController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createSegment);
router.put('/:id', updateSegment);
router.delete('/:id', deleteSegment);

export default router;
