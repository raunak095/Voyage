import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import RecoveryPlan from '../models/RecoveryPlan.js';
import Disruption from '../models/Disruption.js';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import JourneyEvent from '../models/JourneyEvent.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { ProviderFactory } from '../providers/ProviderFactory.js';

export const createDynamicRecoveryPlans = async (journey: any, affectedSegment: any) => {
  const origin = affectedSegment.origin;
  const destination = affectedSegment.destination;
  const baseTime = affectedSegment.departure || new Date();

  // Find all segments of this journey sorted by sequence
  const allSegments = await JourneySegment.find({ journey: journey._id }).sort({ sequence: 1 });
  
  // Find affected index
  const affectedIdx = allSegments.findIndex((s: any) => s._id.toString() === affectedSegment._id.toString());
  const downstreamSegments = affectedIdx !== -1 ? allSegments.slice(affectedIdx + 1) : [];
  
  // Final destination of the journey
  const finalDestination = journey.destination || (allSegments.length > 0 ? allSegments[allSegments.length - 1].destination : destination);

  const isLive = process.env.DATA_MODE === 'live';
  let plans: any[] = [];

  // Helper to calculate score based on user preferences
  const calculatePersonalizedScore = (price: number, duration: number, reliability: number, risk: number, transfers: number, prefs: any) => {
    const speedPref = prefs.speedPreference || 'balanced';
    const budgetPref = prefs.budgetPreference || 'mid';
    const transferPref = prefs.transferPreference || 'flexible';

    let wPrice = 0.3;
    let wDuration = 0.3;
    let wReliability = 0.2;
    let wRisk = 0.2;

    if (budgetPref === 'budget' || speedPref === 'cheapest') {
      wPrice = 0.5;
      wDuration = 0.15;
      wReliability = 0.15;
      wRisk = 0.2;
    } else if (speedPref === 'fastest') {
      wPrice = 0.15;
      wDuration = 0.5;
      wReliability = 0.15;
      wRisk = 0.2;
    } else if (speedPref === 'reliable') {
      wPrice = 0.15;
      wDuration = 0.15;
      wReliability = 0.5;
      wRisk = 0.2;
    }

    const priceScore = Math.max(0, 100 - (price / 150));
    const durationScore = Math.max(0, 100 - (duration / 10));
    let score = Math.round(
      (priceScore * wPrice) + 
      (durationScore * wDuration) + 
      (reliability * wReliability) + 
      ((100 - risk) * wRisk)
    );

    // Apply transfer penalty
    if (transfers > 0) {
      if (transferPref === 'direct') {
        score -= 25 * transfers;
      } else if (transferPref === 'flexible') {
        score -= 10 * transfers;
      }
    }

    return Math.max(10, Math.min(100, score));
  };

  // Get user preferences
  let travelPrefs = journey.preferences || {};
  try {
    const userDoc = await mongoose.model('User').findById(journey.user);
    if (userDoc && userDoc.travelPreferences) {
      travelPrefs = { ...userDoc.travelPreferences.toObject(), ...travelPrefs };
    }
  } catch (err) {
    console.warn('Could not load user preferences:', err);
  }

  if (isLive) {
    // ----------------------------------------------------
    // LIVE MODE SEARCH
    // ----------------------------------------------------
    // Search flights, trains, and buses from affected segment origin to final destination
    let candidates: any[] = [];
    
    // Search direct options (origin to finalDestination)
    try {
      const flights = await ProviderFactory.getFlightProvider().searchFlights(origin, finalDestination, baseTime);
      for (const f of flights) {
        candidates.push({
          type: 'flight',
          provider: f.carrier,
          id: f.flightNo,
          origin: f.origin,
          destination: f.destination,
          departure: f.departure,
          arrival: f.arrival,
          platformOrGate: f.gate || 'Gate T3',
          cost: 7500,
          duration: Math.round((new Date(f.arrival).getTime() - new Date(f.departure).getTime()) / (60 * 1000)),
          risk: 10,
          reliability: 95,
          comfort: 'Premium'
        });
      }
    } catch (e: any) { console.warn('Live Flight search failed:', e.message); }

    try {
      const trains = await ProviderFactory.getTrainProvider().searchTrains(origin, finalDestination, baseTime);
      for (const t of trains) {
        candidates.push({
          type: 'train',
          provider: t.carrier,
          id: t.trainNo,
          origin: t.origin,
          destination: t.destination,
          departure: t.departure,
          arrival: t.arrival,
          platformOrGate: t.platform || 'Platform 1',
          cost: 1200,
          duration: Math.round((new Date(t.arrival).getTime() - new Date(t.departure).getTime()) / (60 * 1000)),
          risk: 15,
          reliability: 88,
          comfort: 'Comfort'
        });
      }
    } catch (e: any) { console.warn('Live Train search failed:', e.message); }

    try {
      const buses = await ProviderFactory.getBusProvider().searchBuses(origin, finalDestination, baseTime);
      for (const b of buses) {
        candidates.push({
          type: 'bus',
          provider: b.operator,
          id: b.busNo,
          origin: b.origin,
          destination: b.destination,
          departure: b.departure,
          arrival: b.arrival,
          platformOrGate: b.platformOrBay || 'Bay 2',
          cost: 800,
          duration: Math.round((new Date(b.arrival).getTime() - new Date(b.departure).getTime()) / (60 * 1000)),
          risk: 25,
          reliability: 80,
          comfort: 'Standard'
        });
      }
    } catch (e: any) { console.warn('Live Bus search failed:', e.message); }

    // If no direct options found, check if we can replace affectedSegment and keep downstream segments
    if (candidates.length === 0 && downstreamSegments.length > 0) {
      // Search for replacement of affectedSegment (origin to affectedSegment.destination)
      let legCandidates: any[] = [];
      try {
        const flights = await ProviderFactory.getFlightProvider().searchFlights(origin, destination, baseTime);
        for (const f of flights) {
          legCandidates.push({
            type: 'flight',
            provider: f.carrier,
            id: f.flightNo,
            origin: f.origin,
            destination: f.destination,
            departure: f.departure,
            arrival: f.arrival,
            platformOrGate: f.gate || 'Gate T2',
            cost: 5000,
            duration: Math.round((new Date(f.arrival).getTime() - new Date(f.departure).getTime()) / (60 * 1000)),
            risk: 10,
            reliability: 95,
            comfort: 'Premium'
          });
        }
      } catch (e) {}

      // Filter and build multi-leg journeys
      for (const leg of legCandidates) {
        // Check connection feasibility with the first downstream segment
        const nextSeg = downstreamSegments[0];
        const connectionBuffer = Math.round((new Date(nextSeg.departure).getTime() - new Date(leg.arrival).getTime()) / (60 * 1000));
        
        if (connectionBuffer >= 30) { // Feasible!
          // Build a recovery journey: leg + downstreamSegments
          const journeyLegs = [
            leg,
            ...downstreamSegments.map((ds: any) => ({
              type: ds.type,
              provider: ds.provider,
              id: ds.platformOrGate || 'Operator',
              origin: ds.origin,
              destination: ds.destination,
              departure: ds.departure,
              arrival: ds.arrival,
              platformOrGate: ds.platformOrGate,
              cost: ds.cost || 0,
              duration: ds.duration || 0,
              risk: ds.risk || 0,
              reliability: 90,
              comfort: 'Standard'
            }))
          ];

          const totalCost = journeyLegs.reduce((sum, l) => sum + l.cost, 0);
          const totalDuration = Math.round((new Date(journeyLegs[journeyLegs.length - 1].arrival).getTime() - new Date(journeyLegs[0].departure).getTime()) / (60 * 1000));
          const totalTransfers = journeyLegs.length - 1;

          candidates.push({
            multileg: true,
            legs: journeyLegs,
            price: totalCost,
            duration: totalDuration,
            transfers: totalTransfers,
            departure: journeyLegs[0].departure,
            arrival: journeyLegs[journeyLegs.length - 1].arrival,
            risk: Math.max(...journeyLegs.map(l => l.risk)),
            reliability: Math.min(...journeyLegs.map(l => l.reliability)),
            comfort: journeyLegs[0].comfort
          });
        }
      }
    }

    // Now construct RecoveryPlans from these candidates
    if (candidates.length > 0) {
      // We map candidates to categories
      // Let's sort candidates by score, price, duration, reliability, comfort, transfers
      const mappedCandidates = candidates.map(c => {
        const isMultileg = c.multileg === true;
        const legs = isMultileg ? c.legs : [c];
        const price = isMultileg ? c.price : c.cost;
        const duration = isMultileg ? c.duration : c.duration;
        const departure = isMultileg ? c.departure : c.departure;
        const arrival = isMultileg ? c.arrival : c.arrival;
        const transfers = isMultileg ? c.transfers : 0;
        const risk = isMultileg ? c.risk : c.risk;
        const reliability = isMultileg ? c.reliability : c.reliability;
        const comfort = isMultileg ? c.comfort : c.comfort;
        const transport = isMultileg ? c.legs.map((l: any) => l.type).join(' + ') : c.type;

        const score = calculatePersonalizedScore(price, duration, reliability, risk, transfers, travelPrefs);
        const deadlineCompliance = new Date(arrival) <= new Date(journey.arrival);
        const budgetCompliance = price <= journey.budget;

        return {
          price,
          duration,
          departure,
          arrival,
          transfers,
          risk,
          reliability,
          comfort,
          transport,
          score,
          deadlineCompliance,
          budgetCompliance,
          segments: legs.map((l: any, idx: number) => ({
            journey: journey._id,
            sequence: affectedSegment.sequence + idx,
            type: l.type,
            provider: l.provider,
            origin: l.origin,
            destination: l.destination,
            departure: l.departure,
            arrival: l.arrival,
            status: 'scheduled',
            platformOrGate: l.platformOrGate || '',
            duration: l.duration,
            cost: l.cost || price,
            risk: l.risk
          }))
        };
      });

      // Find best for each category
      const bestOverall = [...mappedCandidates].sort((a, b) => b.score - a.score)[0];
      const cheapest = [...mappedCandidates].sort((a, b) => a.price - b.price)[0];
      const fastest = [...mappedCandidates].sort((a, b) => new Date(a.arrival).getTime() - new Date(b.arrival).getTime())[0];
      const mostReliable = [...mappedCandidates].sort((a, b) => b.reliability - a.reliability || a.risk - b.risk)[0];
      const mostComfortable = [...mappedCandidates].sort((a, b) => (b.comfort === 'Premium' ? 2 : b.comfort === 'Comfort' ? 1 : 0) - (a.comfort === 'Premium' ? 2 : a.comfort === 'Comfort' ? 1 : 0))[0];
      const fewestTransfers = [...mappedCandidates].sort((a, b) => a.transfers - b.transfers)[0];

      const categories = [
        { cat: 'best_overall', plan: bestOverall, desc: 'Bridges speed, cost, and reliability matching your preferences.' },
        { cat: 'cheapest', plan: cheapest, desc: 'Most economical option available.' },
        { cat: 'fastest', plan: fastest, desc: 'Reaches your final destination at the earliest possible time.' },
        { cat: 'most_reliable', plan: mostReliable, desc: 'Minimizes risk and features high historical reliability.' },
        { cat: 'most_comfortable', plan: mostComfortable, desc: 'Highest comfort rating segments.' },
        { cat: 'fewest_transfers', plan: fewestTransfers, desc: 'Direct route with the fewest connections.' }
      ];

      for (const item of categories) {
        if (item.plan) {
          plans.push(new RecoveryPlan({
            journey: journey._id,
            affectedSegment: affectedSegment._id,
            price: item.plan.price,
            duration: item.plan.duration,
            arrival: item.plan.arrival,
            transfers: item.plan.transfers,
            risk: item.plan.risk,
            reliability: item.plan.reliability,
            score: item.plan.score,
            comfort: item.plan.comfort,
            transport: item.plan.transport,
            deadlineCompliance: item.plan.deadlineCompliance,
            budgetCompliance: item.plan.budgetCompliance,
            recommendationCategory: item.cat,
            recommendationExplanation: item.desc,
            segments: item.plan.segments,
            status: 'generated'
          }));
        }
      }
    }
  }

  // ----------------------------------------------------
  // DEMO MODE / FALLBACK (Deterministic simulated options)
  // ----------------------------------------------------
  if (plans.length === 0) {
    // Generate deterministic simulated recovery options
    const categoriesList = [
      {
        cat: 'best_overall',
        transport: 'Train + Taxi connection',
        type: 'train',
        provider: 'Vande Bharat Express',
        price: 3200,
        duration: 380,
        delayHours: 3.5,
        travelHours: 5,
        transfers: 1,
        risk: 8,
        reliability: 95,
        comfort: 'Premium',
        desc: 'Recommended: Smooth Vande Bharat connection with a pre-booked taxi transfer.'
      },
      {
        cat: 'cheapest',
        transport: 'Express Bus',
        type: 'bus',
        provider: 'Zingbus Sleeper',
        price: 850,
        duration: 540,
        delayHours: 4,
        travelHours: 8,
        transfers: 0,
        risk: 22,
        reliability: 78,
        comfort: 'Standard',
        desc: 'Cheapest option: Direct overnight sleeper bus to the final destination.'
      },
      {
        cat: 'fastest',
        transport: 'Direct Flight',
        type: 'flight',
        provider: 'IndiGo Flight',
        price: 7840,
        duration: 150,
        delayHours: 2,
        travelHours: 2.2,
        transfers: 0,
        risk: 12,
        reliability: 93,
        comfort: 'Premium',
        desc: 'Fastest: Direct flight arriving before your original plan completion.'
      },
      {
        cat: 'most_reliable',
        transport: 'Premium Train',
        type: 'train',
        provider: 'Shatabdi Express',
        price: 1850,
        duration: 340,
        delayHours: 2.5,
        travelHours: 5.5,
        transfers: 0,
        risk: 4,
        reliability: 98,
        comfort: 'Comfort',
        desc: 'Most Reliable: Shatabdi rail service with 98% on-time performance history.'
      },
      {
        cat: 'most_comfortable',
        transport: 'First Class Flight',
        type: 'flight',
        provider: 'Air India Business',
        price: 15400,
        duration: 140,
        delayHours: 3,
        travelHours: 2.3,
        transfers: 0,
        risk: 10,
        reliability: 94,
        comfort: 'First Class',
        desc: 'Most Comfortable: Business class ticket with lounge access.'
      },
      {
        cat: 'fewest_transfers',
        transport: 'Direct Cab Service',
        type: 'taxi',
        provider: 'MakeMyTrip Outstation',
        price: 6000,
        duration: 420,
        delayHours: 1,
        travelHours: 7,
        transfers: 0,
        risk: 18,
        reliability: 85,
        comfort: 'Comfort',
        desc: 'Fewest Transfers: Direct private cab from your location straight to destination.'
      }
    ];

    for (const item of categoriesList) {
      const depTime = new Date(baseTime.getTime() + item.delayHours * 60 * 60 * 1000);
      const arrTime = new Date(depTime.getTime() + item.travelHours * 60 * 60 * 1000);

      const deadlineCompliance = arrTime <= new Date(journey.arrival);
      const budgetCompliance = item.price <= journey.budget;
      const score = calculatePersonalizedScore(item.price, item.duration, item.reliability, item.risk, item.transfers, travelPrefs);

      // Create segments
      let segments: any[] = [];
      if (item.transfers === 0) {
        segments.push({
          journey: journey._id,
          sequence: affectedSegment.sequence,
          type: item.type,
          provider: item.provider,
          origin: affectedSegment.origin,
          destination: finalDestination,
          departure: depTime,
          arrival: arrTime,
          status: 'scheduled',
          platformOrGate: item.type === 'flight' ? 'Gate 4B' : item.type === 'train' ? 'Platform 2' : 'Bay 1',
          duration: item.duration,
          cost: item.price,
          risk: item.risk
        });
      } else {
        const transferPoint = 'Intermediate Hub';
        const midTime = new Date(depTime.getTime() + (item.travelHours - 1) * 60 * 60 * 1000);

        segments.push({
          journey: journey._id,
          sequence: affectedSegment.sequence,
          type: item.type,
          provider: item.provider,
          origin: affectedSegment.origin,
          destination: transferPoint,
          departure: depTime,
          arrival: midTime,
          status: 'scheduled',
          platformOrGate: 'Platform 4',
          duration: item.duration - 60,
          cost: item.price - 500,
          risk: item.risk - 2
        });

        segments.push({
          journey: journey._id,
          sequence: affectedSegment.sequence + 1,
          type: 'taxi',
          provider: 'Local Taxi Transfer',
          origin: transferPoint,
          destination: finalDestination,
          departure: new Date(midTime.getTime() + 15 * 60 * 1000),
          arrival: arrTime,
          status: 'scheduled',
          platformOrGate: 'Taxi Stand',
          duration: 45,
          cost: 500,
          risk: 2
        });
      }

      plans.push(new RecoveryPlan({
        journey: journey._id,
        affectedSegment: affectedSegment._id,
        price: item.price,
        duration: item.duration,
        arrival: arrTime,
        transfers: item.transfers,
        risk: item.risk,
        reliability: item.reliability,
        score,
        comfort: item.comfort,
        transport: item.transport,
        deadlineCompliance,
        budgetCompliance,
        recommendationCategory: item.cat,
        recommendationExplanation: item.desc,
        segments,
        status: 'generated'
      }));
    }
  }

  // Insert to DB
  await RecoveryPlan.insertMany(plans);
  return plans;
};

export const generateRecoveryPlans = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { disruptionId } = req.body;

  if (!disruptionId) {
    return res.status(400).json({ error: 'disruptionId is required' });
  }

  try {
    const disruption = await Disruption.findById(disruptionId);
    if (!disruption) return res.status(404).json({ error: 'Disruption not found' });

    const journey = await Journey.findById(disruption.journey);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const affectedSegment = await JourneySegment.findById(disruption.segment);
    if (!affectedSegment) return res.status(404).json({ error: 'Affected segment not found' });

    const plans = await createDynamicRecoveryPlans(journey, affectedSegment);

    // Log event
    await new JourneyEvent({
      journey: journey._id,
      eventType: 'recovery_generated',
      segment: affectedSegment._id,
      details: { count: String(plans.length) }
    }).save();

    return res.status(200).json(plans);
  } catch (error) {
    next(error);
  }
};

export const listRecoveryPlans = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId } = req.params;

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const plans = await RecoveryPlan.find({ journey: journeyId }).sort({ score: -1 });
    return res.status(200).json(plans);
  } catch (error) {
    next(error);
  }
};

export const getRecoveryPlan = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const plan = await RecoveryPlan.findById(id);
    if (!plan) return res.status(404).json({ error: 'Recovery plan not found' });

    const journey = await Journey.findById(plan.journey);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    return res.status(200).json(plan);
  } catch (error) {
    next(error);
  }
};

export const selectRecoveryPlan = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const plan = await RecoveryPlan.findById(id);
    if (!plan) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Recovery plan not found' });
    }

    const journey = await Journey.findById(plan.journey);
    if (!journey) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'Journey not found' });
    }

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    // Update plan status
    plan.status = 'selected';
    await plan.save({ session });

    // Mark other recovery plans for this disruption as ignored
    await RecoveryPlan.updateMany(
      { journey: journey._id, affectedSegment: plan.affectedSegment, _id: { $ne: plan._id } },
      { $set: { status: 'ignored' } },
      { session }
    );

    // Remove the disrupted segment and all downstream segments
    const affectedSegDoc = await JourneySegment.findById(plan.affectedSegment).session(session);
    if (affectedSegDoc) {
      await JourneySegment.deleteMany({
        journey: journey._id,
        sequence: { $gte: affectedSegDoc.sequence }
      }).session(session);
    } else {
      await JourneySegment.findByIdAndDelete(plan.affectedSegment).session(session);
    }

    // Add the new recovery segments
    for (const recSeg of plan.segments) {
      const segment = new JourneySegment({
        journey: journey._id,
        sequence: recSeg.sequence,
        type: recSeg.type,
        provider: recSeg.provider,
        origin: recSeg.origin,
        destination: recSeg.destination,
        departure: recSeg.departure,
        arrival: recSeg.arrival,
        status: 'scheduled',
        platformOrGate: recSeg.platformOrGate,
        duration: recSeg.duration,
        cost: recSeg.cost,
        risk: recSeg.risk,
        connectionInformation: recSeg.connectionInformation
      });
      await segment.save({ session });
    }

    // Resolve the Disruption
    await Disruption.findOneAndUpdate(
      { journey: journey._id, segment: plan.affectedSegment, status: { $ne: 'resolved' } },
      { status: 'resolved', actualImpact: 'rebooked_via_recovery_plan' },
      { session }
    );

    // Update Journey status
    journey.status = 'recovering';
    journey.journeyHealth = 'RECOVERING';
    await journey.save({ session });

    // Audit logs
    await new JourneyEvent({
      journey: journey._id,
      eventType: 'recovery_selected',
      details: { recoveryPlanId: plan._id.toString() }
    }).save({ session });

    await new JourneyEvent({
      journey: journey._id,
      eventType: 'journey_recovered',
      details: { message: 'Journey state transitioned back to normal operation.' }
    }).save({ session });

    await session.commitTransaction();
    session.endSession();

    const { getPopulatedJourney } = await import('./journeyController.js');
    const populatedJourney = await getPopulatedJourney(journey);
    return res.status(200).json({ message: 'Recovery plan applied successfully', journey: populatedJourney });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};
