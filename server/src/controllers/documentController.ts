import { Response, NextFunction } from 'express';
import TravelDocument from '../models/TravelDocument.js';
import Journey from '../models/Journey.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const createDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId, type, title, reference, metadata } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    if (journeyId) {
      const journey = await Journey.findById(journeyId);
      if (!journey) return res.status(404).json({ error: 'Journey not found' });

      // Enforce ownership of the journey
      if (journey.user.toString() !== userId) {
        return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
      }
    }

    const doc = new TravelDocument({
      user: userId,
      journey: journeyId || null,
      type: type || 'other',
      title,
      reference: reference || '',
      metadata: metadata || {}
    });

    await doc.save();
    return res.status(201).json(doc);
  } catch (error) {
    next(error);
  }
};

export const listDocuments = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const docs = await TravelDocument.find({ user: userId }).sort({ createdAt: -1 });
    return res.status(200).json(docs);
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const doc = await TravelDocument.findById(id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    // Enforce ownership
    if (doc.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this document' });
    }

    await TravelDocument.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};
