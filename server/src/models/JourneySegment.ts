import mongoose, { Schema } from 'mongoose';

export const JourneySegmentSchema = new Schema({
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', required: true, index: true },
  sequence: { type: Number, required: true },
  type: { 
    type: String, 
    enum: ['flight', 'train', 'bus', 'taxi', 'metro', 'walking', 'hotel', 'transfer', 'connection', 'activity'], 
    required: true 
  },
  provider: { type: String, default: '' },
  origin: { type: String, default: '' },
  destination: { type: String, default: '' },
  departure: { type: Date, required: true },
  arrival: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['scheduled', 'delayed', 'cancelled', 'completed'], 
    default: 'scheduled' 
  },
  booking: { type: Schema.Types.ObjectId, ref: 'Booking' },
  platformOrGate: { type: String, default: '' },
  duration: { type: Number, default: 0 }, // in minutes
  cost: { type: Number, default: 0 },
  risk: { type: Number, default: 0, min: 0, max: 100 },
  connectionInformation: { type: String, default: '' }
}, { 
  timestamps: true 
});

export default mongoose.models.JourneySegment || mongoose.model('JourneySegment', JourneySegmentSchema);
