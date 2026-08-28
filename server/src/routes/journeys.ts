import { Router } from 'express';
import { 
  getJourneys, 
  getJourneyById, 
  createJourney, 
  updateJourney,
  deleteJourney,
  triggerDisruptionCompatibility, 
  rebookAlternativeCompatibility,
  getDisruptionByJourneyCompatibility,
  recalculateJourneyData,
  shareJourney,
  unshareJourney,
  getSharedJourney
} from '../controllers/journeyController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Public shared journey lookup
router.get('/shared/:shareToken', getSharedJourney);

// Apply auth middleware to subsequent journey routes
router.use(authenticateToken);

router.get('/', getJourneys);
router.get('/:id', getJourneyById);
router.post('/', createJourney);
router.put('/:id', updateJourney);
router.delete('/:id', deleteJourney);

// Share management handlers
router.post('/:id/share', shareJourney);
router.delete('/:id/share', unshareJourney);

// Compatibility & Recalculate handlers
router.post('/:id/disrupt', triggerDisruptionCompatibility);
router.post('/:id/rebook', rebookAlternativeCompatibility);
router.get('/:id/disruption', getDisruptionByJourneyCompatibility);
router.post('/:id/recalculate', recalculateJourneyData);

export default router;
