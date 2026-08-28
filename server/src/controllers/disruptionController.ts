import { Response, NextFunction } from 'express';
import Disruption from '../models/Disruption.js';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import JourneyEvent from '../models/JourneyEvent.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const createDisruption = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId, segmentId, type, severity, description, expectedImpact, actualImpact, status, source, metadata } = req.body;

  if (!journeyId || !segmentId || !type || !description) {
    return res.status(400).json({ error: 'journeyId, segmentId, type, and description are required' });
  }

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const segment = await JourneySegment.findById(segmentId);
    if (!segment) return res.status(404).json({ error: 'Segment not found' });

    const disruption = new Disruption({
      journey: journeyId,
      segment: segmentId,
      type,
      severity: severity || 'medium',
      description,
      expectedImpact,
      actualImpact,
      status: status || 'detected',
      source: source || 'system',
      metadata: metadata || {}
    });

    await disruption.save();

    // Trigger journey state change
    journey.journeyHealth = severity === 'critical' || severity === 'high' ? 'CRITICAL' : 'AT_RISK';
    journey.status = 'disrupted';
    await journey.save();

    // Update segment status based on disruption type
    segment.status = type === 'cancellation' ? 'cancelled' : 'delayed';
    await segment.save();

    // Log Event
    await new JourneyEvent({
      journey: journeyId,
      eventType: type === 'cancellation' ? 'cancellation' : 'delay',
      segment: segmentId,
      details: { disruptionId: disruption._id, description }
    }).save();

    return res.status(201).json(disruption);
  } catch (error) {
    next(error);
  }
};

export const getDisruption = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const disruption = await Disruption.findById(id);
    if (!disruption) return res.status(404).json({ error: 'Disruption not found' });

    const journey = await Journey.findById(disruption.journey);
    if (!journey) return res.status(404).json({ error: 'Associated journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    return res.status(200).json(disruption);
  } catch (error) {
    next(error);
  }
};

export const updateDisruption = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const updateData = req.body;

  try {
    const disruption = await Disruption.findById(id);
    if (!disruption) return res.status(404).json({ error: 'Disruption not found' });

    const journey = await Journey.findById(disruption.journey);
    if (!journey) return res.status(404).json({ error: 'Associated journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const updated = await Disruption.findByIdAndUpdate(id, updateData, { new: true });
    
    // If disruption is resolved, update health
    if (updateData.status === 'resolved') {
      journey.journeyHealth = 'HEALTHY';
      journey.status = 'recovering';
      await journey.save();
    }

    return res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};
