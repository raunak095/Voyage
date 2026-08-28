import { Router } from 'express';
import { generateRecoveryPlans, listRecoveryPlans, getRecoveryPlan, selectRecoveryPlan } from '../controllers/recoveryController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/generate', generateRecoveryPlans);
router.get('/journey/:journeyId', listRecoveryPlans);
router.get('/:id', getRecoveryPlan);
router.post('/:id/select', selectRecoveryPlan);

export default router;
