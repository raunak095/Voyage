import mongoose, { Schema } from 'mongoose';

const BookingSchema = new Schema({
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', required: true, index: true },
  segment: { type: Schema.Types.ObjectId, ref: 'JourneySegment', required: true, index: true },
  provider: { type: String, required: true },
  reference: { type: String, required: true }, // Booking PNR / Reference Code
  status: { 
    type: String, 
    enum: ['confirmed', 'pending', 'cancelled'], 
    default: 'confirmed' 
  },
  departure: { type: Date, required: true },
  arrival: { type: Date, required: true },
  seatInformation: { type: String, default: '' },
  bookingMetadata: { type: Map, of: String, default: () => new Map() }
}, { 
  timestamps: true 
});

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
