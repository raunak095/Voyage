import { Router } from 'express';
import { 
  evaluateJourneyRisk, 
  generateClaimLetter, 
  getConversation, 
  sendMessage,
  generateSmartChecklist,
  clearConversation
} from '../controllers/aiController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Secure AI routes with authentication
router.use(authenticateToken);

router.post('/evaluate-risk', evaluateJourneyRisk);
router.post('/generate-claim', generateClaimLetter);
router.post('/smart-checklist', generateSmartChecklist);


// Conversation management
router.get('/conversation/:journeyId', getConversation);
router.post('/conversation/:journeyId/message', sendMessage);
router.delete('/conversation/:journeyId', clearConversation);

export default router;
