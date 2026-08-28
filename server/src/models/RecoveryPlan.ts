import mongoose, { Schema } from 'mongoose';
import { JourneySegmentSchema } from './JourneySegment.js';

const RecoveryPlanSchema = new Schema({
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', required: true, index: true },
  affectedSegment: { type: Schema.Types.ObjectId, ref: 'JourneySegment', required: true, index: true },
  segments: [JourneySegmentSchema], // Array of proposed recovery segments
  price: { type: Number, default: 0 },
  duration: { type: Number, default: 0 }, // Total duration of proposed route in minutes
  arrival: { type: Date, required: true },
  transfers: { type: Number, default: 0 },
  risk: { type: Number, default: 0, min: 0, max: 100 },
  reliability: { type: Number, default: 100, min: 0, max: 100 },
  score: { type: Number, default: 100, min: 0, max: 100 },
  comfort: { type: String, default: 'Standard' },
  transport: { type: String, default: '' },
  deadlineCompliance: { type: Boolean, default: true },
  budgetCompliance: { type: Boolean, default: true },
  recommendationCategory: { 
    type: String, 
    enum: ['best_overall', 'cheapest', 'fastest', 'most_reliable', 'most_comfortable', 'fewest_transfers'], 
    default: 'best_overall' 
  },
  recommendationExplanation: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['generated', 'selected', 'ignored'], 
    default: 'generated',
    index: true 
  }
}, { 
  timestamps: true 
});

export default mongoose.models.RecoveryPlan || mongoose.model('RecoveryPlan', RecoveryPlanSchema);
