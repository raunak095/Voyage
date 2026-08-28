import { Router } from 'express';
import { autocompleteLocations, searchMultimodalJourneys, saveSelectedJourney } from '../controllers/searchController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Location suggestions does not require authentication to allow queries on forms
router.get('/locations', autocompleteLocations);

// Search and Save routes require valid JWT tokens
router.use(authenticateToken);
router.post('/', searchMultimodalJourneys);
router.post('/save', saveSelectedJourney);

export default router;
