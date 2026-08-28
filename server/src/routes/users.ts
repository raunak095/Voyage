import { Router } from 'express';
import { getProfile, updateProfile, getPreferences, updatePreferences, onboardUser } from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);
router.put('/onboard', onboardUser);


export default router;
