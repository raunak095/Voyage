import { Router } from 'express';
import { loadScenario, resetScenario, triggerDemoEvent } from '../controllers/demoController.js';
import { getProviderHealth } from '../controllers/providerController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/load', loadScenario);
router.post('/reset', resetScenario);
router.post('/trigger', triggerDemoEvent);
router.get('/providers/health', getProviderHealth);

export default router;
