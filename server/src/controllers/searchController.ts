import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { ProviderFactory } from '../providers/ProviderFactory.js';

// Autocomplete Location Seeds
const LOCATIONS = [
  { name: 'New Delhi (DEL)', code: 'DEL', coords: [28.6139, 77.2090] },
  { name: 'Kolkata (CCU)', code: 'CCU', coords: [22.5726, 88.3639] },
  { name: 'Mumbai (BOM)', code: 'BOM', coords: [19.0760, 72.8777] },
  { name: 'Pune (PUNE)', code: 'PUNE', coords: [18.5204, 73.8567] },
  { name: 'Goa (GOI)', code: 'GOI', coords: [15.2993, 74.1240] },
  { name: 'Bengaluru (BLR)', code: 'BLR', coords: [12.9716, 77.5946] },
  { name: 'Chennai (MAA)', code: 'MAA', coords: [13.0827, 80.2707] }
];

export const autocompleteLocations = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const query = (req.query.q as string || '').toLowerCase().trim();
  
  if (!query) {
    return res.status(200).json(LOCATIONS.slice(0, 4));
  }

  // 1. Get static matches first
  const staticMatches = LOCATIONS.filter(loc => 
    loc.name.toLowerCase().includes(query) || 
    loc.code.toLowerCase().includes(query)
  );

  // 2. Fetch global results from Open-Meteo Geocoding API
  let globalMatches: any[] = [];
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`
    );
    if (geoRes.ok) {
      const geoData = await geoRes.json();
      if (geoData.results && Array.isArray(geoData.results)) {
        globalMatches = geoData.results.map((r: any) => {
          const countryCode = r.country_code ? r.country_code.toUpperCase() : 'LOC';
          const cityName = r.name;
          // Generate a pseudo-airport-style code from city name (3 letters)
          const cityCode = cityName.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || countryCode;
          const nameLabel = `${cityName}, ${r.admin1 || r.country || ''} (${countryCode})`;
          
          return {
            name: nameLabel,
            code: cityCode,
            coords: [r.latitude, r.longitude]
          };
        });
      }
    }
  } catch (err) {
    console.warn('Geocoding autocomplete failed:', err);
  }

  // Combine static and global matches, avoiding city duplicates by base name
  const combined = [...staticMatches];
  globalMatches.forEach(g => {
    const baseName = g.name.split(',')[0].toLowerCase();
    const isDup = combined.some(c => c.name.split(',')[0].toLowerCase() === baseName);
    if (!isDup) {
      combined.push(g);
    }
  });

  return res.status(200).json(combined.slice(0, 8));
};

export const searchMultimodalJourneys = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { origin, destination, date, travellers, preferences, constraints } = req.body;

  if (!origin || !destination || !date) {
    return res.status(400).json({ error: 'Origin, destination and travel date are required' });
  }

  const travelDate = new Date(date);
  const isLive = process.env.DATA_MODE === 'live';
  const label = isLive ? 'LIVE' : 'DEMO / SIMULATED';

  let flights: any[] = [];
  let trains: any[] = [];
  let buses: any[] = [];
  let hotels: any[] = [];

  // Gracefully handle individual provider failures
  try {
    flights = await ProviderFactory.getFlightProvider().searchFlights(origin, destination, travelDate);
  } catch (err) {
    console.warn('Flight provider unavailable or failed:', err);
  }

  try {
    trains = await ProviderFactory.getTrainProvider().searchTrains(origin, destination, travelDate);
  } catch (err) {
    console.warn('Train provider unavailable or failed:', err);
  }

  try {
    buses = await ProviderFactory.getBusProvider().searchBuses(origin, destination, travelDate);
  } catch (err) {
    console.warn('Bus provider unavailable or failed:', err);
  }

  try {
    hotels = await ProviderFactory.getHotelProvider().searchHotels(destination, travelDate, new Date(travelDate.getTime() + 24 * 60 * 60 * 1000));
  } catch (err) {
    console.warn('Hotel provider unavailable or failed:', err);
  }

  const itineraries: any[] = [];

  const compileItinerary = (mainSegment: any, type: 'flight' | 'train' | 'bus') => {
    const transitDep = new Date(mainSegment.departure);
    const transitArr = new Date(mainSegment.arrival);

    const priceMultiplier = travellers || 1;
    let mainCost = 0;
    let comfort = 'Standard';
    let baseReliability = 85;
    let baseRisk = 15;

    if (type === 'flight') {
      mainCost = 5000 * priceMultiplier;
      comfort = 'Premium';
      baseReliability = 92;
      baseRisk = 10;
    } else if (type === 'train') {
      mainCost = 1500 * priceMultiplier;
      comfort = 'Comfort';
      baseReliability = 80;
      baseRisk = 20;
    } else {
      mainCost = 800 * priceMultiplier;
      comfort = 'Economy';
      baseReliability = 70;
      baseRisk = 30;
    }

    // Taxi leg 1 (Home to Terminal)
    const taxi1Dep = new Date(transitDep.getTime() - 90 * 60 * 1000);
    const taxi1Arr = new Date(transitDep.getTime() - 50 * 60 * 1000);
    const taxi1Leg = {
      sequence: 1,
      type: 'taxi',
      provider: 'Ola Cabs',
      origin: 'Home Address',
      destination: mainSegment.origin,
      departure: taxi1Dep,
      arrival: taxi1Arr,
      status: 'scheduled',
      platformOrGate: 'Terminal Gate',
      duration: 40,
      cost: 600,
      risk: 12
    };

    // Main leg
    const mainLeg = {
      sequence: 2,
      type,
      provider: mainSegment.carrier || mainSegment.operator || 'Carrier Express',
      origin: mainSegment.origin,
      destination: mainSegment.destination,
      departure: transitDep,
      arrival: transitArr,
      status: mainSegment.status || 'scheduled',
      platformOrGate: mainSegment.gate || mainSegment.platform || mainSegment.platformOrBay || 'TBD',
      duration: Math.round((transitArr.getTime() - transitDep.getTime()) / (60 * 1000)),
      cost: mainCost,
      risk: baseRisk
    };

    // Taxi leg 2 (Terminal to Hotel)
    const taxi2Dep = new Date(transitArr.getTime() + 20 * 60 * 1000);
    const taxi2Arr = new Date(transitArr.getTime() + 50 * 60 * 1000);
    const taxi2Leg = {
      sequence: 3,
      type: 'taxi',
      provider: 'Airport Taxi Co',
      origin: mainSegment.destination,
      destination: 'Sojournpartner Hotel',
      departure: taxi2Dep,
      arrival: taxi2Arr,
      status: 'scheduled',
      platformOrGate: 'Exit Terminal',
      duration: 30,
      cost: 500,
      risk: 10
    };

    // Match a hotel from search results if available, otherwise use fallback
    const matchedHotel = hotels[itineraries.length % Math.max(1, hotels.length)] || {
      name: 'Sojournpartner Hotel',
      price: 3500,
      address: `${mainSegment.destination} Stay`
    };

    // Hotel leg
    const hotelLeg = {
      sequence: 4,
      type: 'hotel',
      provider: matchedHotel.name,
      origin: mainSegment.destination,
      destination: matchedHotel.address || `${matchedHotel.name} Stay`,
      departure: taxi2Arr,
      arrival: new Date(taxi2Arr.getTime() + 24 * 60 * 60 * 1000), // 1 day stay
      status: 'scheduled',
      platformOrGate: 'Room Suite',
      duration: 1440,
      cost: matchedHotel.price,
      risk: 0
    };

    const segments = [taxi1Leg, mainLeg, taxi2Leg, hotelLeg];
    const totalPrice = segments.reduce((sum, s) => sum + s.cost, 0);
    const totalDuration = Math.round((hotelLeg.arrival.getTime() - taxi1Leg.departure.getTime()) / (60 * 1000));
    const transfersCount = 2; // Taxi to Main, Main to Hotel Taxi

    // Score evaluation matching priority
    const priority = preferences?.speedPreference || 'balanced';
    let wPrice = 0.3;
    let wDuration = 0.3;
    let wReliability = 0.2;
    let wRisk = 0.2;

    if (priority === 'cheapest') {
      wPrice = 0.6;
      wDuration = 0.1;
      wReliability = 0.1;
      wRisk = 0.2;
    } else if (priority === 'fastest') {
      wPrice = 0.1;
      wDuration = 0.6;
      wReliability = 0.1;
      wRisk = 0.2;
    } else if (priority === 'reliable') {
      wPrice = 0.2;
      wDuration = 0.1;
      wReliability = 0.5;
      wRisk = 0.2;
    }

    const priceScore = Math.max(0, 100 - (totalPrice / 250));
    const durationScore = Math.max(0, 100 - (totalDuration / 30));
    const finalScore = Math.round(
      (priceScore * wPrice) + 
      (durationScore * wDuration) + 
      (baseReliability * wReliability) + 
      ((100 - baseRisk) * wRisk)
    );

    return {
      id: `${type}-${mainLeg.provider}-${transitDep.getTime()}`,
      segments,
      transportModes: ['taxi', type, 'hotel'],
      departure: taxi1Leg.departure,
      arrival: hotelLeg.arrival,
      duration: totalDuration,
      transfers: transfersCount,
      price: totalPrice,
      reliability: baseReliability,
      risk: baseRisk,
      comfort,
      score: Math.max(10, Math.min(100, finalScore))
    };
  };

  // Compile options from transit matches
  flights.forEach(f => itineraries.push(compileItinerary(f, 'flight')));
  trains.forEach(t => itineraries.push(compileItinerary(t, 'train')));
  buses.forEach(b => itineraries.push(compileItinerary(b, 'bus')));

  // Filter out options violating constraints
  let filtered = [...itineraries];
  if (constraints) {
    if (constraints.maxPrice) {
      filtered = filtered.filter(i => i.price <= constraints.maxPrice);
    }
    if (constraints.allowedModes && constraints.allowedModes.length > 0) {
      filtered = filtered.filter(i => 
        i.segments.some((s: any) => constraints.allowedModes.includes(s.type))
      );
    }
  }

  // Generate Tags & Explanations using actual data
  if (filtered.length > 0) {
    const byPrice = [...filtered].sort((a, b) => a.price - b.price);
    const byDuration = [...filtered].sort((a, b) => a.duration - b.duration);
    const byScore = [...filtered].sort((a, b) => b.score - a.score);
    const byReliability = [...filtered].sort((a, b) => b.reliability - a.reliability);

    filtered.forEach(item => {
      const tags: string[] = [];
      let explanation = 'Comfortable door-to-door multimodal transit route.';

      if (item.id === byScore[0].id) {
        tags.push('BEST OVERALL');
        explanation = `Recommended because it balances speed and reliability with a comfort rating of "${item.comfort}" and safety score of ${item.score}.`;
      }
      if (item.id === byPrice[0].id) {
        tags.push('CHEAPEST');
        explanation = `Recommended because it minimizes cost to a total of ₹${item.price.toLocaleString()} using budget taxi and ground transit segments.`;
      }
      if (item.id === byDuration[0].id) {
        tags.push('FASTEST');
        explanation = `Recommended because it delivers the earliest arrival, completing the door-to-door journey in only ${Math.round(item.duration / 60)} hours.`;
      }
      if (item.id === byReliability[0].id && !tags.includes('BEST OVERALL')) {
        tags.push('MOST RELIABLE');
        explanation = `Recommended because it features segments with high historical uptime and minimal connection risk metrics.`;
      }

      (item as any).recommendationTags = tags;
      (item as any).explanation = explanation;
    });
  }

  return res.status(200).json({
    mode: label,
    itineraries: filtered
  });
};

export const saveSelectedJourney = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { name, segments, price, duration } = req.body;

  if (!name || !segments || !Array.isArray(segments) || segments.length === 0) {
    return res.status(400).json({ error: 'Journey name and segments are required' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const firstLeg = segments[0];
    const lastLeg = segments[segments.length - 1];

    const journey = new Journey({
      user: userId,
      name,
      origin: firstLeg.origin || 'Origin',
      destination: lastLeg.destination || 'Destination',
      departure: new Date(firstLeg.departure),
      arrival: new Date(lastLeg.arrival),
      status: 'planned',
      budget: price || 0,
      travellerCount: 1,
      journeyScore: req.body.score || 95
    });

    await journey.save({ session });

    // Save segments
    const segmentDocs = segments.map((seg, idx) => new JourneySegment({
      journey: journey._id,
      sequence: idx + 1,
      type: seg.type,
      provider: seg.provider || 'Operator',
      origin: seg.origin,
      destination: seg.destination,
      departure: new Date(seg.departure),
      arrival: new Date(seg.arrival),
      status: 'scheduled',
      platformOrGate: seg.platformOrGate || '',
      duration: seg.duration || 0,
      cost: seg.cost || 0,
      risk: seg.risk || 0
    }));

    await JourneySegment.insertMany(segmentDocs, { session });
    await session.commitTransaction();

    return res.status(201).json({
      message: 'Multimodal journey created and saved successfully',
      journeyId: journey._id
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};
