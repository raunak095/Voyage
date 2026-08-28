import mongoose, { Schema } from 'mongoose';
import { TravelPreferenceSchema } from './TravelPreference.js';

const JourneySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  departure: { type: Date, required: true },
  arrival: { type: Date, required: true },
  status: {
    type: String,
    enum: ['planned', 'preparing', 'traveling', 'disrupted', 'recovering', 'completed', 'archived'],
    default: 'planned',
    index: true
  },
  journeyHealth: {
    type: String,
    enum: ['HEALTHY', 'WATCH', 'AT_RISK', 'CRITICAL', 'DISRUPTED', 'RECOVERING', 'COMPLETED'],
    default: 'HEALTHY'
  },
  journeyScore: { type: Number, default: 100, min: 0, max: 100 },
  budget: { type: Number, default: 0 },
  travellerCount: { type: Number, default: 1 },
  preferences: { type: TravelPreferenceSchema, default: () => ({}) },
  currentSegment: { type: Schema.Types.ObjectId, ref: 'JourneySegment' },
  shareToken: { type: String, default: null, index: true }
}, {
  timestamps: true
});

export default mongoose.models.Journey || mongoose.model('Journey', JourneySchema);
