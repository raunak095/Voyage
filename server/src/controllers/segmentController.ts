import { Response, NextFunction } from 'express';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import JourneyEvent from '../models/JourneyEvent.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const createSegment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId, sequence, type, provider, origin, destination, departure, arrival, status, platformOrGate, duration, cost, risk, connectionInformation } = req.body;

  if (!journeyId || !type || !departure || !arrival) {
    return res.status(400).json({ error: 'journeyId, type, departure, and arrival are required' });
  }

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const nextSeq = sequence || (await JourneySegment.countDocuments({ journey: journeyId })) + 1;

    const segment = new JourneySegment({
      journey: journeyId,
      sequence: nextSeq,
      type,
      provider,
      origin,
      destination,
      departure: new Date(departure),
      arrival: new Date(arrival),
      status: status || 'scheduled',
      platformOrGate,
      duration: duration || 0,
      cost: cost || 0,
      risk: risk || 0,
      connectionInformation
    });

    await segment.save();

    // Log Event
    await new JourneyEvent({
      journey: journeyId,
      eventType: 'segment_changed',
      segment: segment._id,
      details: { action: 'segment_created', type, provider }
    }).save();

    return res.status(201).json(segment);
  } catch (error) {
    next(error);
  }
};

export const updateSegment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const updateData = req.body;

  try {
    const segment = await JourneySegment.findById(id);
    if (!segment) return res.status(404).json({ error: 'Segment not found' });

    const journey = await Journey.findById(segment.journey);
    if (!journey) return res.status(404).json({ error: 'Associated journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const updated = await JourneySegment.findByIdAndUpdate(id, updateData, { new: true });

    // Log Event
    await new JourneyEvent({
      journey: journey._id,
      eventType: 'segment_changed',
      segment: id,
      details: { action: 'segment_updated', ...updateData }
    }).save();

    return res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteSegment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const segment = await JourneySegment.findById(id);
    if (!segment) return res.status(404).json({ error: 'Segment not found' });

    const journey = await Journey.findById(segment.journey);
    if (!journey) return res.status(404).json({ error: 'Associated journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    await JourneySegment.findByIdAndDelete(id);

    // Log Event
    await new JourneyEvent({
      journey: journey._id,
      eventType: 'segment_changed',
      details: { action: 'segment_deleted', deletedId: id }
    }).save();

    return res.status(200).json({ message: 'Segment deleted successfully' });
  } catch (error) {
    next(error);
  }
};
