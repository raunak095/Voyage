import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import crypto from 'crypto';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import JourneyEvent from '../models/JourneyEvent.js';
import User from '../models/User.js';
import Disruption from '../models/Disruption.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { calculateJourneyScore, determineJourneyHealth, generateDynamicTimeline } from '../services/journeyIntelligence.js';
import { ProviderFactory } from '../providers/ProviderFactory.js';
import { processTelemetryEvent } from '../services/eventPipeline.js';

// Helper to populate journey segments as legs for frontend compatibility
export const getPopulatedJourney = async (journeyDoc: any) => {
  const segments = await JourneySegment.find({ journey: journeyDoc._id }).sort({ sequence: 1 });
  const userDoc = await User.findById(journeyDoc.user);
  
  const score = calculateJourneyScore(journeyDoc, segments, userDoc);
  const healthData = determineJourneyHealth(journeyDoc, segments);
  const timeline = generateDynamicTimeline(journeyDoc, segments);

  // Sync calculated fields back to document if needed
  if (journeyDoc.journeyScore !== score || journeyDoc.journeyHealth !== healthData.status) {
    await Journey.findByIdAndUpdate(journeyDoc._id, {
      journeyScore: score,
      journeyHealth: healthData.status
    });
  }

  const journeyObj = journeyDoc.toObject();
  journeyObj.journeyScore = score;
  journeyObj.journeyHealth = healthData.status;
  journeyObj.healthExplanation = healthData.explanation;
  journeyObj.timeline = timeline;

  journeyObj.budgetLimit = journeyDoc.budget || 0;
  journeyObj.passengers = journeyDoc.travellerCount || 1;
  journeyObj.legs = segments.map((seg: any) => ({
    _id: seg._id,
    type: seg.type,
    id: seg.provider && seg.platformOrGate ? `${seg.provider} ${seg.platformOrGate}` : (seg.provider || `SEG-${seg.sequence}`),
    carrier: seg.provider || 'Operator',
    provider: seg.provider || 'Operator',
    origin: seg.origin,
    destination: seg.destination,
    departureTime: seg.departure,
    arrivalTime: seg.arrival,
    status: seg.status,
    seat: seg.platformOrGate || '',
    gate: seg.platformOrGate || '',
    riskScore: seg.risk,
    sequence: seg.sequence,
    connectionInformation: seg.connectionInformation,
    cost: seg.cost,
    duration: seg.duration,
    booking: seg.booking
  }));
  return journeyObj;
};

export const getJourneys = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const journeys = await Journey.find({ user: userId, status: { $ne: 'archived' } }).sort({ createdAt: -1 });
    
    // Populate all journeys
    const populated = await Promise.all(journeys.map(j => getPopulatedJourney(j)));
    return res.status(200).json(populated);
  } catch (error) {
    next(error);
  }
};

export const getJourneyById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const journey = await Journey.findById(id);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const populated = await getPopulatedJourney(journey);
    return res.status(200).json(populated);
  } catch (error) {
    next(error);
  }
};

export const createJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  let { name, origin, destination, departure, arrival, budget, travellerCount, preferences, legs } = req.body;

  // Align client formats to backend database schema
  if (legs && Array.isArray(legs) && legs.length > 0) {
    const firstLeg = legs[0];
    if (!origin) origin = firstLeg.origin;
    if (!destination) destination = firstLeg.destination;
    if (!departure) departure = firstLeg.departureTime || firstLeg.departure;
    if (!arrival) arrival = firstLeg.arrivalTime || firstLeg.arrival;
  }

  budget = budget || req.body.budgetLimit || 0;
  travellerCount = travellerCount || req.body.passengers || 1;

  if (!name || !origin || !destination || !departure || !arrival) {
    return res.status(400).json({ error: 'Missing required journey details' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const newJourney = new Journey({
      user: userId,
      name,
      origin,
      destination,
      departure: new Date(departure),
      arrival: new Date(arrival),
      budget: budget || 0,
      travellerCount: travellerCount || 1,
      preferences: preferences || {},
      status: 'planned'
    });

    await newJourney.save({ session });

    // Create segments if provided
    if (legs && Array.isArray(legs)) {
      for (let i = 0; i < legs.length; i++) {
        const leg = legs[i];
        const segment = new JourneySegment({
          journey: newJourney._id,
          sequence: i + 1,
          type: leg.type,
          provider: leg.carrier || leg.provider || '',
          origin: leg.origin || '',
          destination: leg.destination || '',
          departure: new Date(leg.departureTime || leg.departure),
          arrival: new Date(leg.arrivalTime || leg.arrival),
          status: leg.status || 'scheduled',
          platformOrGate: leg.gate || leg.seat || leg.platformOrGate || '',
          duration: leg.duration || 0,
          cost: leg.cost || 0,
          risk: leg.riskScore || leg.risk || 0,
          connectionInformation: leg.connectionInformation || ''
        });
        await segment.save({ session });
      }
    }

    // Log Event
    const createEvent = new JourneyEvent({
      journey: newJourney._id,
      eventType: 'journey_created',
      details: { name: newJourney.name }
    });
    await createEvent.save({ session });

    await session.commitTransaction();
    session.endSession();

    const populated = await getPopulatedJourney(newJourney);
    return res.status(201).json(populated);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const updateJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const updateData = req.body;

  try {
    const journey = await Journey.findById(id);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const updated = await Journey.findByIdAndUpdate(id, updateData, { new: true });
    
    // Log event if status changed
    if (updateData.status && updateData.status !== journey.status) {
      await new JourneyEvent({
        journey: id,
        eventType: 'segment_changed',
        details: { oldStatus: journey.status, newStatus: updateData.status }
      }).save();
    }

    const populated = await getPopulatedJourney(updated);
    return res.status(200).json(populated);
  } catch (error) {
    next(error);
  }
};

export const deleteJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const journey = await Journey.findById(id);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    // Mark as archived instead of hard delete to preserve history
    journey.status = 'archived';
    await journey.save();

    return res.status(200).json({ message: 'Journey archived successfully' });
  } catch (error) {
    next(error);
  }
};

// --- COMPATIBILITY HANDLERS FOR OLD FRONTEND CLIENT ---
import { selectRecoveryPlan, createDynamicRecoveryPlans } from './recoveryController.js';
import { triggerDemoEvent } from './demoController.js';
import RecoveryPlan from '../models/RecoveryPlan.js';

export const rebookAlternativeCompatibility = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { alternativeId } = req.body;
  req.params.id = alternativeId;
  return selectRecoveryPlan(req, res, next);
};

export const triggerDisruptionCompatibility = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { legId, type, description } = req.body;
  req.body.journeyId = id;
  req.body.segmentId = legId;
  return triggerDemoEvent(req, res, next);
};

export const getDisruptionByJourneyCompatibility = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    const disruption = await Disruption.findOne({ journey: id, status: { $ne: 'resolved' } });
    if (!disruption) return res.status(404).json({ error: 'No active disruption' });

    let alternatives = await RecoveryPlan.find({ affectedSegment: disruption.segment });
    
    if (alternatives.length === 0) {
      const journey = await Journey.findById(id);
      const affectedSegment = await JourneySegment.findById(disruption.segment);
      if (journey && affectedSegment) {
        alternatives = await createDynamicRecoveryPlans(journey, affectedSegment);
      }
    }
    
    const mappedAlternatives = alternatives.map((alt: any) => {
      const altObj = alt.toObject();
      altObj.legs = alt.segments.map((seg: any) => ({
        _id: seg._id,
        type: seg.type,
        id: seg.provider || 'Operator',
        carrier: seg.provider || 'Operator',
        origin: seg.origin,
        destination: seg.destination,
        departureTime: seg.departure,
        arrivalTime: seg.arrival
      }));
      return altObj;
    });

    return res.status(200).json({ 
      disruption, 
      alternatives: mappedAlternatives, 
      mode: process.env.DATA_MODE === 'live' ? 'LIVE' : 'DEMO / SIMULATED' 
    });
  } catch (error) {
    next(error);
  }
};

export const recalculateJourneyData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const journey = await Journey.findById(id);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });
    if (journey.user.toString() !== userId) return res.status(403).json({ error: 'Forbidden' });

    // In LIVE mode: check details from active API providers
    const isLive = process.env.DATA_MODE === 'live';
    const segments = await JourneySegment.find({ journey: id }).sort({ sequence: 1 });

    if (isLive && userId) {
      for (const seg of segments) {
        if (seg.type === 'flight' && seg.provider) {
          try {
            const flight = await ProviderFactory.getFlightProvider().getFlightDetails(seg.provider, seg.departure);
            if (flight) {
              let changed = false;
              let eventType: any = 'FLIGHT_DELAY';
              let delayMinutes = flight.delayMinutes || 0;
              
              if (flight.status === 'cancelled') {
                eventType = 'FLIGHT_CANCELLATION';
                changed = seg.status !== 'cancelled';
              } else if (flight.delayMinutes > 0) {
                eventType = 'FLIGHT_DELAY';
                changed = true; // new delay discovered
              } else if (flight.gate && flight.gate !== seg.platformOrGate) {
                eventType = 'GATE_CHANGE';
                changed = true;
              }

              if (changed) {
                await processTelemetryEvent(userId, id, seg._id.toString(), {
                  eventType,
                  description: `Live provider flight update: Flight status changed to ${flight.status}. Delay: ${delayMinutes}m. Gate: ${flight.gate || 'TBD'}`,
                  delayMinutes,
                  newPlatformOrGate: flight.gate
                });
              }
            }
          } catch (err) {
            console.warn(`Failed to update flight ${seg.provider}:`, err);
          }
        } else if (seg.type === 'train' && seg.provider) {
          try {
            const train = await ProviderFactory.getTrainProvider().getTrainDetails(seg.provider, seg.departure);
            if (train) {
              let changed = false;
              let eventType: any = 'TRAIN_DELAY';
              let delayMinutes = train.delayMinutes || 0;

              if (train.status === 'cancelled') {
                eventType = 'TRAIN_DELAY'; // generic cancellation/severe delay
                changed = seg.status !== 'cancelled';
              } else if (train.delayMinutes > 0) {
                eventType = 'TRAIN_DELAY';
                changed = true;
              } else if (train.platform && train.platform !== seg.platformOrGate) {
                eventType = 'PLATFORM_CHANGE';
                changed = true;
              }

              if (changed) {
                await processTelemetryEvent(userId, id, seg._id.toString(), {
                  eventType,
                  description: `Live provider train update: Status changed to ${train.status}. Delay: ${delayMinutes}m. Platform: ${train.platform || 'TBD'}`,
                  delayMinutes,
                  newPlatformOrGate: train.platform
                });
              }
            }
          } catch (err) {
            console.warn(`Failed to update train ${seg.provider}:`, err);
          }
        }
      }
    }

    // Load populated journey (automatically calculates score/health and updates DB)
    const populated = await getPopulatedJourney(journey);
    return res.status(200).json(populated);
  } catch (error) {
    next(error);
  }
};

// Share Journey - POST /api/journeys/:id/share
export const shareJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const journey = await Journey.findById(id);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    if (!journey.shareToken) {
      journey.shareToken = crypto.randomUUID();
      await journey.save();
    }

    return res.status(200).json({ shareToken: journey.shareToken });
  } catch (error) {
    next(error);
  }
};

// Unshare Journey - DELETE /api/journeys/:id/share
export const unshareJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const journey = await Journey.findById(id);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    journey.shareToken = null;
    await journey.save();

    return res.status(200).json({ message: 'Journey unshared successfully' });
  } catch (error) {
    next(error);
  }
};

// Get Shared Journey (Public) - GET /api/journeys/shared/:shareToken
export const getSharedJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { shareToken } = req.params;

  try {
    const journey = await Journey.findOne({ shareToken });
    if (!journey) return res.status(404).json({ error: 'Shared journey not found' });

    const segments = await JourneySegment.find({ journey: journey._id }).sort({ sequence: 1 });
    const disruptions = await Disruption.find({ journey: journey._id, status: { $ne: 'resolved' } });

    // Return safe, filtered payload excluding sensitive info
    return res.status(200).json({
      name: journey.name,
      origin: journey.origin,
      destination: journey.destination,
      departure: journey.departure,
      arrival: journey.arrival,
      status: journey.status,
      journeyHealth: journey.journeyHealth,
      segments: segments.map(s => ({
        sequence: s.sequence,
        type: s.type,
        provider: s.provider,
        origin: s.origin,
        destination: s.destination,
        departure: s.departure,
        arrival: s.arrival,
        status: s.status,
        platformOrGate: s.platformOrGate
      })),
      disruptions: disruptions.map(d => ({
        type: d.type,
        description: d.description,
        severity: d.severity,
        status: d.status
      }))
    });
  } catch (error) {
    next(error);
  }
};
