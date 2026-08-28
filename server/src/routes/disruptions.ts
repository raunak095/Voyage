import { Router } from 'express';
import { createDisruption, getDisruption, updateDisruption } from '../controllers/disruptionController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createDisruption);
router.get('/:id', getDisruption);
router.put('/:id', updateDisruption);

export default router;
