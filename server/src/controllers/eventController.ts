import { Response, NextFunction } from 'express';
import JourneyEvent from '../models/JourneyEvent.js';
import Journey from '../models/Journey.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getJourneyHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { journeyId } = req.params;
  const userId = req.user?.id;

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const events = await JourneyEvent.find({ journey: journeyId }).sort({ timestamp: -1 });
    return res.status(200).json(events);
  } catch (error) {
    next(error);
  }
};
