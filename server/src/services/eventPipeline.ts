import mongoose from 'mongoose';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import JourneyEvent from '../models/JourneyEvent.js';
import Disruption from '../models/Disruption.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { calculateJourneyScore, determineJourneyHealth } from './journeyIntelligence.js';
import { createDynamicRecoveryPlans } from '../controllers/recoveryController.js';

export interface TelemetryEventPayload {
  eventType:
  | 'FLIGHT_DELAY'
  | 'FLIGHT_CANCELLATION'
  | 'GATE_CHANGE'
  | 'TRAIN_DELAY'
  | 'BUS_DELAY'
  | 'PLATFORM_CHANGE'
  | 'MISSED_CONNECTION'
  | 'WEATHER_RISK'
  | 'TRAFFIC_RISK'
  | 'BOOKING_CHANGE';
  description: string;
  delayMinutes?: number;
  newPlatformOrGate?: string;
  weatherSeverity?: 'clear' | 'minor' | 'moderate' | 'severe';
  trafficSeverity?: 'low' | 'moderate' | 'heavy' | 'blocked';
}

export const processTelemetryEvent = async (
  userId: string,
  journeyId: string,
  segmentId: string,
  payload: TelemetryEventPayload
): Promise<any> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const journey = await Journey.findById(journeyId).session(session);
    if (!journey) throw new Error('Journey not found');

    const segment = await JourneySegment.findById(segmentId).session(session);
    if (!segment) throw new Error('Segment not found');

    // 1. Compare State & Avoid Redundant Processing
    const previousStatus = segment.status;
    const previousPlatform = segment.platformOrGate;
    const previousArrival = new Date(segment.arrival);
    const previousDeparture = new Date(segment.departure);

    let isChanged = false;
    let normalizedStatus = segment.status;
    let newArrival = new Date(segment.arrival);
    let newDeparture = new Date(segment.departure);
    let normalizedPlatform = segment.platformOrGate;

    // 2. Normalize and apply update details
    if (payload.eventType === 'FLIGHT_CANCELLATION') {
      normalizedStatus = 'cancelled';
      isChanged = previousStatus !== 'cancelled';
    } else if (
      payload.eventType === 'FLIGHT_DELAY' ||
      payload.eventType === 'TRAIN_DELAY' ||
      payload.eventType === 'BUS_DELAY'
    ) {
      normalizedStatus = 'delayed';
      const delayMs = (payload.delayMinutes || 0) * 60 * 1000;
      if (delayMs > 0) {
        newArrival = new Date(previousArrival.getTime() + delayMs);
        // If it delays departures (like flight delays boarding time)
        newDeparture = new Date(previousDeparture.getTime() + delayMs);
        isChanged = true;
      } else {
        isChanged = previousStatus !== 'delayed';
      }
    } else if (payload.eventType === 'GATE_CHANGE' || payload.eventType === 'PLATFORM_CHANGE') {
      normalizedPlatform = payload.newPlatformOrGate || segment.platformOrGate;
      isChanged = previousPlatform !== normalizedPlatform;
    } else if (payload.eventType === 'WEATHER_RISK' || payload.eventType === 'TRAFFIC_RISK') {
      isChanged = true; // Risk updates are always dynamic
    } else if (payload.eventType === 'BOOKING_CHANGE') {
      isChanged = true;
    } else if (payload.eventType === 'MISSED_CONNECTION') {
      normalizedStatus = 'delayed';
      isChanged = true;
    }

    if (!isChanged) {
      // Return early if no logical change in state
      await session.abortTransaction();
      session.endSession();
      return journey;
    }

    // Update segment details in DB
    segment.status = normalizedStatus;
    segment.arrival = newArrival;
    segment.departure = newDeparture;
    segment.platformOrGate = normalizedPlatform;
    if (payload.delayMinutes) {
      segment.duration += payload.delayMinutes;
    }
    // Calculate segment risk increase for delays/weather
    if (payload.eventType.includes('DELAY')) {
      segment.risk = Math.min(100, (segment.risk || 15) + 15);
    } else if (payload.eventType === 'FLIGHT_CANCELLATION') {
      segment.risk = 100;
    }
    await segment.save({ session });

    // 3. Proactive Risk & Impact Analysis
    // Shift subsequent legs departure if needed or evaluate layovers
    const allSegments = await JourneySegment.find({ journey: journeyId }).session(session);
    const sortedSegments = [...allSegments].sort((a, b) => a.sequence - b.sequence);

    let recoveryRequired = false;
    let minConnectionBuffer = 9999;
    let deadlineViolated = false;

    // Check for layover connection buffer drops
    for (let i = 0; i < sortedSegments.length - 1; i++) {
      const cur = sortedSegments[i];
      const nextLeg = sortedSegments[i + 1];
      const curArrival = new Date(cur.arrival).getTime();
      const nextDeparture = new Date(nextLeg.departure).getTime();
      const bufferMinutes = Math.round((nextDeparture - curArrival) / (60 * 1000));

      if (bufferMinutes < minConnectionBuffer && bufferMinutes >= 0) {
        minConnectionBuffer = bufferMinutes;
      }

      if (bufferMinutes < 15) {
        recoveryRequired = true; // Connection is broken/unviable
      }
    }

    if (segment.status === 'cancelled') {
      recoveryRequired = true;
    }

    // Check for arrival deadline violation (Journey budget & times check)
    const finalArrival = new Date(sortedSegments[sortedSegments.length - 1].arrival);
    if (finalArrival > new Date(journey.arrival)) {
      deadlineViolated = true;
    }

    // 4. Create Disruption Document
    if (segment.status === 'cancelled' || segment.status === 'delayed' || deadlineViolated || minConnectionBuffer < 30) {
      const severity = segment.status === 'cancelled' || minConnectionBuffer < 15 ? 'critical' : 'high';

      // Map internal event type to Disruption model enum values
      const disruptionTypeMap: Record<string, string> = {
        'FLIGHT_CANCELLATION': 'cancellation',
        'TRAIN_DELAY': 'delay',
        'FLIGHT_DELAY': 'delay',
        'BUS_DELAY': 'delay',
        'GATE_CHANGE': 'delay',
        'PLATFORM_CHANGE': 'delay',
        'WEATHER_ALERT': 'weather',
        'STRIKE_ALERT': 'strike',
        'MISSED_CONNECTION': 'missed_connection'
      };
      const disruptionType = disruptionTypeMap[payload.eventType] || 'delay';

      const disruption = new Disruption({
        journey: journeyId,
        segment: segmentId,
        type: disruptionType,
        severity,
        description: payload.description,
        status: 'detected',
        source: 'system'
      });
      await disruption.save({ session });
    }

    // 5. Recalculate Health & Score using deterministic logic
    const userDoc = await User.findById(userId).session(session);
    const calculatedScore = calculateJourneyScore(journey, sortedSegments, userDoc);
    const healthResult = determineJourneyHealth(journey, sortedSegments);

    // Save recalculated metrics
    journey.journeyScore = calculatedScore;
    journey.journeyHealth = healthResult.status;
    if (recoveryRequired) {
      journey.status = 'disrupted';
    }
    await journey.save({ session });

    // 6. Notification Severity Classifier
    let notificationSeverity: 'critical' | 'warning' | 'info' = 'info';
    let alertTitle = 'Journey Update';

    if (payload.eventType === 'FLIGHT_CANCELLATION' || recoveryRequired) {
      notificationSeverity = 'critical';
      alertTitle = '🚨 Critical Disruption: Action Required';
    } else if (
      payload.eventType.includes('DELAY') ||
      payload.eventType === 'GATE_CHANGE' ||
      payload.eventType === 'PLATFORM_CHANGE' ||
      minConnectionBuffer < 45
    ) {
      notificationSeverity = 'warning';
      alertTitle = '⚠️ Layover Warning Update';
    } else {
      notificationSeverity = 'info';
      alertTitle = 'ℹ️ Journey Routine Update';
    }

    let formattedMessage = `${segment.provider} update: ${payload.description}`;
    if (notificationSeverity === 'critical' || notificationSeverity === 'warning') {
      const whatStr = payload.eventType === 'FLIGHT_CANCELLATION' || segment.status === 'cancelled'
        ? `Cancellation on segment ${segment.provider} (${segment.id || 'N/A'})`
        : `Delay/alert on segment ${segment.provider} (${segment.id || 'N/A'})`;
      const actionStr = recoveryRequired
        ? 'Please navigate to the Rescue Center tab immediately to select a recovery alternative rebooking'
        : 'Ensure connection buffer timing is compatible with your active travel schedule';
      formattedMessage = `WHAT: ${whatStr}.\nWHY: Telemetry alert: ${payload.description || 'scheduling variance'}.\nACTION: ${actionStr}.`;
    }

    const notification = new Notification({
      user: userId,
      journey: journeyId,
      type: 'disruption',
      severity: notificationSeverity,
      title: alertTitle,
      message: formattedMessage,
      action: `/recovery-center/${journeyId}`
    });
    await notification.save({ session });

    // 7. Store Event History detail (what changed, when, previous, new state, impact)
    const changeDetails = new Map<string, string>();
    changeDetails.set('previousState', `Status: ${previousStatus}, Platform: ${previousPlatform}, Arrival: ${previousArrival.toISOString()}`);
    changeDetails.set('newState', `Status: ${segment.status}, Platform: ${segment.platformOrGate}, Arrival: ${segment.arrival.toISOString()}`);
    changeDetails.set('affectedSegment', segment.type);
    changeDetails.set('impact', `Buffer: ${minConnectionBuffer}m, Deadline Violated: ${deadlineViolated}`);
    changeDetails.set('actionTaken', recoveryRequired ? 'Recovery options initialized' : 'Telemetry logged');

    await new JourneyEvent({
      journey: journeyId,
      eventType: segment.status === 'cancelled' ? 'cancellation' : segment.status === 'delayed' ? 'delay' : 'segment_changed',
      segment: segmentId,
      details: changeDetails
    }).save({ session });

    // 8. Determine and Trigger Recovery Options
    if (recoveryRequired) {
      // Auto-trigger recovery alternative generation
      await createDynamicRecoveryPlans(journey, segment);
    }

    await session.commitTransaction();
    session.endSession();

    // Reload fully populated journey object
    const { getPopulatedJourney } = await import('../controllers/journeyController.js');
    return await getPopulatedJourney(journey);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};
