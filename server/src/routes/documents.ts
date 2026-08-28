import { Router } from 'express';
import { createDocument, listDocuments, deleteDocument } from '../controllers/documentController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createDocument);
router.get('/', listDocuments);
router.delete('/:id', deleteDocument);

export default router;
