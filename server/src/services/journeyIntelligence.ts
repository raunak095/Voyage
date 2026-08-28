import mongoose from 'mongoose';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import { ProviderFactory } from '../providers/ProviderFactory.js';

export const calculateJourneyScore = (journey: any, segments: any[], user: any): number => {
  let score = 100;

  // Preferences extraction
  const speedPref = user?.travelPreferences?.speedPreference || 'balanced';

  // 1. Budget Penalty
  const totalCost = segments.reduce((sum, s) => sum + s.cost, 0);
  const budgetCap = journey.budget || 0;
  if (budgetCap > 0 && totalCost > budgetCap) {
    let costExcessPenalty = ((totalCost - budgetCap) / budgetCap) * 15;
    // Double penalty for cheapest/budget weighting
    if (speedPref === 'cheapest') {
      costExcessPenalty *= 2.0;
    }
    score -= costExcessPenalty;
  }

  // 2. Transfers Penalty
  // Penalty for major transitions (any segment index beyond first major leg)
  const transfersCount = segments.filter(s => s.type !== 'taxi' && s.type !== 'walking').length - 1;
  if (transfersCount > 0) {
    let transferPenalty = transfersCount * 8;
    // Double transfers penalty for family weighting
    if (speedPref === 'family' || speedPref === 'solo') {
      transferPenalty = transfersCount * 15;
    }
    score -= transferPenalty;
  }

  // 3. Connection Buffer Penalty
  // Calculate buffer times between sequential segments
  let bufferPenalty = 0;
  for (let i = 0; i < segments.length - 1; i++) {
    const currentLeg = segments[i];
    const nextLeg = segments[i + 1];
    const currentArrival = new Date(currentLeg.arrival).getTime();
    const nextDeparture = new Date(nextLeg.departure).getTime();
    const bufferMin = Math.round((nextDeparture - currentArrival) / (60 * 1000));

    if (bufferMin >= 0 && bufferMin < 45) {
      let penalty = (45 - bufferMin) * 0.5;
      // Double buffer penalty for reliability-first or family weightings
      if (speedPref === 'reliable' || speedPref === 'family') {
        penalty *= 2.0;
      }
      bufferPenalty += penalty;
    }
  }
  score -= bufferPenalty;

  // 4. Reliability & Risk Penalty
  const totalReliability = segments.reduce((sum, s) => {
    let rel = 90; // base taxi reliability
    if (s.type === 'flight') rel = 92;
    if (s.type === 'train') rel = 82;
    if (s.type === 'bus') rel = 72;
    return sum + rel;
  }, 0);
  const avgReliability = segments.length > 0 ? totalReliability / segments.length : 85;
  let reliabilityPenalty = (100 - avgReliability) * 0.5;
  if (speedPref === 'reliable') {
    reliabilityPenalty *= 2.0;
  }
  score -= reliabilityPenalty;

  const maxRisk = segments.reduce((max, s) => Math.max(max, s.risk || 0), 0);
  score -= maxRisk * 0.3;

  // 5. Accessibility Weighting Check
  const accessibility = user?.accessibilityPreferences || [];
  if (accessibility.length > 0) {
    // If accessibility concerns exist, check if there are walking segments over 10 minutes or lack of platform details
    const hasLongWalks = segments.some(s => s.type === 'walking' && s.duration > 10);
    if (hasLongWalks) {
      score -= 15; // accessibility deduction
    }
  }

  // Constrain score
  return Math.max(0, Math.min(100, Math.round(score)));
};

export const determineJourneyHealth = (journey: any, segments: any[]): { status: string, explanation: string } => {
  // Check if journey is completed
  const now = new Date();
  const allCompleted = segments.every(s => s.status === 'completed' || new Date(s.arrival) < now);
  if (allCompleted && segments.length > 0) {
    return {
      status: 'COMPLETED',
      explanation: 'The journey has successfully concluded and the traveler has reached their final destination.'
    };
  }

  // Check if recovery is active
  if (journey.status === 'recovering') {
    return {
      status: 'RECOVERING',
      explanation: 'Alternate recovery itineraries have been established and are currently being monitored.'
    };
  }

  // Check if any leg is cancelled
  const hasCancelled = segments.some(s => s.status === 'cancelled');
  if (hasCancelled || journey.status === 'disrupted') {
    return {
      status: 'DISRUPTED',
      explanation: 'A segment has been officially cancelled or delayed past its departure, causing a broken connection.'
    };
  }

  // Check connection layovers
  let minBuffer = 9999;
  let hasActiveDelay = false;
  let maxDelayMinutes = 0;

  for (let i = 0; i < segments.length - 1; i++) {
    const currentLeg = segments[i];
    const nextLeg = segments[i + 1];
    const currentArrival = new Date(currentLeg.arrival).getTime();
    const nextDeparture = new Date(nextLeg.departure).getTime();
    const bufferMin = Math.round((nextDeparture - currentArrival) / (60 * 1000));

    if (bufferMin < minBuffer && bufferMin >= 0) {
      minBuffer = bufferMin;
    }

    if (currentLeg.status === 'delayed') {
      hasActiveDelay = true;
      maxDelayMinutes = Math.max(maxDelayMinutes, 20); // generic delay estimate
    }
  }

  if (minBuffer < 10) {
    return {
      status: 'CRITICAL',
      explanation: `A delayed leg has reduced a transfer connection buffer to ${minBuffer} minutes. A missed connection is highly probable.`
    };
  }

  if (minBuffer < 25) {
    return {
      status: 'AT_RISK',
      explanation: `A delayed leg has reduced a transfer connection buffer to ${minBuffer} minutes. Telemetry monitoring alert.`
    };
  }

  if (hasActiveDelay || minBuffer < 45) {
    return {
      status: 'WATCH',
      explanation: `One of the transit legs has a minor delay of under 15 minutes. High connection layovers prevent immediate risk.`
    };
  }

  return {
    status: 'HEALTHY',
    explanation: 'All segments are on-schedule and connection buffers are well above safety margins.'
  };
};

export const generateDynamicTimeline = (journey: any, segments: any[]): any[] => {
  const timeline: any[] = [];
  const now = new Date();

  // Sort segments by sequence
  const sorted = [...segments].sort((a, b) => a.sequence - b.sequence);

  sorted.forEach((seg, idx) => {
    const depTime = new Date(seg.departure);
    const arrTime = new Date(seg.arrival);

    let status: 'completed' | 'current' | 'upcoming' = 'upcoming';
    if (now > arrTime) {
      status = 'completed';
    } else if (now >= depTime && now <= arrTime) {
      status = 'current';
    }

    // Departure Node
    let depInstruction = `Board your ${seg.provider} ${seg.type}`;
    if (seg.type === 'taxi') depInstruction = `Board cab with ${seg.provider}`;
    if (seg.type === 'hotel') depInstruction = `Check in at ${seg.provider}`;

    let bufferMin = 0;
    if (idx < sorted.length - 1) {
      const nextSeg = sorted[idx + 1];
      bufferMin = Math.round((new Date(nextSeg.departure).getTime() - arrTime.getTime()) / (60 * 1000));
    }

    timeline.push({
      time: depTime,
      location: seg.origin,
      status,
      instruction: depInstruction,
      buffer: bufferMin > 0 ? bufferMin : null,
      risk: seg.risk,
      notes: seg.connectionInformation || `Ready for departure. Platform/Gate: ${seg.platformOrGate || 'TBD'}`
    });

    // Arrival Node
    let arrInstruction = `Arrive at ${seg.destination}`;
    if (seg.type === 'hotel') arrInstruction = `Check out from ${seg.provider}`;

    timeline.push({
      time: arrTime,
      location: seg.destination,
      status: now > arrTime ? 'completed' : 'upcoming',
      instruction: arrInstruction,
      buffer: null,
      risk: 0,
      notes: `Arrival scheduled at ${arrTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
    });
  });

  return timeline.sort((a, b) => a.time.getTime() - b.time.getTime());
};
