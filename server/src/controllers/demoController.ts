import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import Booking from '../models/Booking.js';
import Disruption from '../models/Disruption.js';
import RecoveryPlan from '../models/RecoveryPlan.js';
import JourneyEvent from '../models/JourneyEvent.js';
import Notification from '../models/Notification.js';
import TravelDocument from '../models/TravelDocument.js';
import AIConversation from '../models/AIConversation.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { getPopulatedJourney } from './journeyController.js';
import { processTelemetryEvent } from '../services/eventPipeline.js';

export const loadScenario = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Clean old demo data for this user
    const userObjId = new mongoose.Types.ObjectId(userId);
    const oldJourneys = await Journey.find({ user: userObjId, isDemo: true });
    const journeyIds = oldJourneys.map(j => j._id);

    await JourneySegment.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await Booking.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await Disruption.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await RecoveryPlan.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await JourneyEvent.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await AIConversation.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await Journey.deleteMany({ user: userObjId, isDemo: true }).session(session);

    const now = new Date();

    // 1. Corporate Summit - Kolkata
    const departureDelhi = new Date(now.getTime() + 12 * 60 * 60 * 1000); // 12 hours from now
    const arrivalKolkata = new Date(departureDelhi.getTime() + 2 * 60 * 60 * 1000 + 15 * 60 * 1000);
    const deadlineKolkata = new Date(arrivalKolkata.getTime() + 4 * 60 * 60 * 1000);

    const journey1 = new Journey({
      user: userObjId,
      name: "Corporate Summit - Kolkata",
      origin: "New Delhi (DEL)",
      destination: "Kolkata (CCU)",
      departure: departureDelhi,
      arrival: arrivalKolkata,
      status: 'preparing',
      journeyHealth: 'HEALTHY',
      journeyScore: 100,
      budget: 10000,
      travellerCount: 1,
      isDemo: true
    });
    await journey1.save({ session });

    const segment1 = new JourneySegment({
      journey: journey1._id,
      sequence: 1,
      type: 'flight',
      provider: 'Air India',
      origin: 'New Delhi (DEL)',
      destination: 'Kolkata (CCU)',
      departure: departureDelhi,
      arrival: arrivalKolkata,
      status: 'scheduled',
      platformOrGate: 'Gate T3 - 12',
      duration: 135,
      cost: 6500,
      risk: 25,
      connectionInformation: 'Direct flight connection to summit. Bring laptop chargers.'
    });
    await segment1.save({ session });

    const booking1 = new Booking({
      journey: journey1._id,
      segment: segment1._id,
      provider: 'Air India',
      reference: 'AI-2709-PNR',
      status: 'confirmed',
      departure: departureDelhi,
      arrival: arrivalKolkata,
      seatInformation: '14C'
    });
    await booking1.save({ session });

    segment1.booking = booking1._id;
    await segment1.save({ session });

    // 2. Weekend Getaway - Goa
    const depMumbai = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const arrPune = new Date(depMumbai.getTime() + 3 * 60 * 60 * 1000);
    const depPune = new Date(arrPune.getTime() + 35 * 60 * 1000); // 35 min buffer!
    const arrGoa = new Date(depPune.getTime() + 6 * 60 * 60 * 1000);

    const journey2 = new Journey({
      user: userObjId,
      name: "Weekend Getaway - Goa",
      origin: "Mumbai (CSMT)",
      destination: "Goa (Panaji)",
      departure: depMumbai,
      arrival: arrGoa,
      status: 'planned',
      journeyHealth: 'AT_RISK',
      journeyScore: 68,
      budget: 8000,
      travellerCount: 2,
      isDemo: true
    });
    await journey2.save({ session });

    const segment2a = new JourneySegment({
      journey: journey2._id,
      sequence: 1,
      type: 'train',
      provider: 'Indian Railways',
      origin: 'Mumbai (CSMT)',
      destination: 'Pune Junction (PUNE)',
      departure: depMumbai,
      arrival: arrPune,
      status: 'scheduled',
      platformOrGate: 'Platform 8',
      duration: 180,
      cost: 450,
      risk: 78,
      connectionInformation: 'Short connection window at Pune Junction. Quick platform swap.'
    });
    await segment2a.save({ session });

    const booking2a = new Booking({
      journey: journey2._id,
      segment: segment2a._id,
      provider: 'Indian Railways',
      reference: 'CSMT-PUNE-PNR',
      status: 'confirmed',
      departure: depMumbai,
      arrival: arrPune,
      seatInformation: 'Coach C1 - 42'
    });
    await booking2a.save({ session });
    segment2a.booking = booking2a._id;
    await segment2a.save({ session });

    const segment2b = new JourneySegment({
      journey: journey2._id,
      sequence: 2,
      type: 'bus',
      provider: 'KSRTC',
      origin: 'Pune Bus Stand',
      destination: 'Goa (Panaji)',
      departure: depPune,
      arrival: arrGoa,
      status: 'scheduled',
      platformOrGate: 'Bay 4',
      duration: 360,
      cost: 1200,
      risk: 60
    });
    await segment2b.save({ session });

    const booking2b = new Booking({
      journey: journey2._id,
      segment: segment2b._id,
      provider: 'KSRTC',
      reference: 'KSRTC-GOA-PNR',
      status: 'confirmed',
      departure: depPune,
      arrival: arrGoa,
      seatInformation: 'Seat 12'
    });
    await booking2b.save({ session });
    segment2b.booking = booking2b._id;
    await segment2b.save({ session });

    // Seed events
    await new JourneyEvent({
      journey: journey1._id,
      eventType: 'journey_created',
      details: { message: 'Demo scenario 1 loaded' }
    }).save({ session });

    await new JourneyEvent({
      journey: journey2._id,
      eventType: 'journey_created',
      details: { message: 'Demo scenario 2 loaded' }
    }).save({ session });

    await session.commitTransaction();
    session.endSession();

    const j1Pop = await getPopulatedJourney(journey1);
    const j2Pop = await getPopulatedJourney(journey2);

    return res.status(200).json({
      message: 'Demo scenarios successfully seeded',
      journeys: [j1Pop, j2Pop]
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const resetScenario = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const userJourneys = await Journey.find({ user: userObjId });
    const journeyIds = userJourneys.map(j => j._id);

    await JourneySegment.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await Booking.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await Disruption.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await RecoveryPlan.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await JourneyEvent.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await AIConversation.deleteMany({ journey: { $in: journeyIds } }).session(session);
    await Notification.deleteMany({ user: userObjId }).session(session);
    await TravelDocument.deleteMany({ user: userObjId }).session(session);
    await Journey.deleteMany({ user: userObjId }).session(session);

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({ message: 'All journey and demo data reset successfully' });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const triggerDemoEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId, segmentId, type, description } = req.body;

  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  if (!journeyId || !segmentId || !type || !description) {
    return res.status(400).json({ error: 'journeyId, segmentId, type, and description are required' });
  }

  try {
    const segment = await JourneySegment.findById(segmentId);
    if (!segment) return res.status(404).json({ error: 'Segment not found' });

    // Handle reminders directly
    if (type === 'boarding_reminder' || type === 'departure_reminder') {
      const isBoarding = type === 'boarding_reminder';
      const notification = new Notification({
        user: userId,
        journey: journeyId,
        type: 'update',
        severity: 'info',
        title: isBoarding ? '📢 Boarding Call Reminder' : '⏰ Departure Reminder',
        message: isBoarding 
          ? `WHAT: Boarding is now active for ${segment.provider} (${segment.id}).\nWHY: Flight departure is in 30 minutes.\nACTION: Please proceed to ${segment.platformOrGate || 'Gate TBD'} immediately.`
          : `WHAT: Departure reminder for your upcoming leg ${segment.provider}.\nWHY: Scheduled departure is in 2 hours.\nACTION: Check in your baggage and head to security.`,
        action: `/journey/${journeyId}`
      });
      await notification.save();
      
      const populated = await getPopulatedJourney(await Journey.findById(journeyId));
      return res.status(200).json({
        message: 'Demo reminder notification triggered successfully',
        journey: populated,
        disruption: null
      });
    }

    let eventType: any = 'FLIGHT_DELAY';
    let delayMinutes = 0;
    let newPlatformOrGate = '';

    if (type === 'cancellation') {
      eventType = 'FLIGHT_CANCELLATION';
    } else if (type === 'delay') {
      eventType = segment.type === 'train' ? 'TRAIN_DELAY' : segment.type === 'bus' ? 'BUS_DELAY' : 'FLIGHT_DELAY';
      delayMinutes = 45; // simulate 45 min delay
    } else if (type === 'gate_change') {
      eventType = segment.type === 'train' ? 'PLATFORM_CHANGE' : 'GATE_CHANGE';
      newPlatformOrGate = segment.type === 'train' ? 'Platform 12' : 'Gate T3-14B';
    } else if (type === 'weather_warning') {
      eventType = 'WEATHER_RISK';
    }

    const updatedJourneyObj = await processTelemetryEvent(userId, journeyId, segmentId, {
      eventType,
      description,
      delayMinutes,
      newPlatformOrGate
    });

    // Fetch the latest disruption for this journey to include in response
    const latestDisruption = await Disruption.findOne({ journey: journeyId, status: { $ne: 'resolved' } }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Demo disruption event triggered successfully',
      journey: updatedJourneyObj,
      disruption: latestDisruption
    });
  } catch (error) {
    next(error);
  }
};
