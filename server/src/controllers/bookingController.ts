import { Response, NextFunction } from 'express';
import Booking from '../models/Booking.js';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const createBooking = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId, segmentId, provider, reference, status, departure, arrival, seatInformation, bookingMetadata } = req.body;

  if (!journeyId || !segmentId || !provider || !reference || !departure || !arrival) {
    return res.status(400).json({ error: 'journeyId, segmentId, provider, reference, departure, and arrival are required' });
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

    const booking = new Booking({
      journey: journeyId,
      segment: segmentId,
      provider,
      reference,
      status: status || 'confirmed',
      departure: new Date(departure),
      arrival: new Date(arrival),
      seatInformation,
      bookingMetadata: bookingMetadata || {}
    });

    await booking.save();

    // Link booking to segment
    segment.booking = booking._id;
    await segment.save();

    return res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};

export const getBooking = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const journey = await Journey.findById(booking.journey);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    return res.status(200).json(booking);
  } catch (error) {
    next(error);
  }
};

export const updateBooking = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;
  const updateData = req.body;

  try {
    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const journey = await Journey.findById(booking.journey);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    const updated = await Booking.findByIdAndUpdate(id, updateData, { new: true });
    return res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};
