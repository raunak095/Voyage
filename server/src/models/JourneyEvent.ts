import mongoose, { Schema } from 'mongoose';

const JourneyEventSchema = new Schema({
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', required: true, index: true },
  eventType: { 
    type: String, 
    enum: [
      'journey_created', 
      'segment_changed', 
      'delay', 
      'cancellation', 
      'gate_change', 
      'platform_change', 
      'risk_detected', 
      'recovery_generated', 
      'recovery_selected', 
      'journey_recovered'
    ], 
    required: true,
    index: true 
  },
  timestamp: { type: Date, default: Date.now, required: true },
  segment: { type: Schema.Types.ObjectId, ref: 'JourneySegment' },
  details: { type: Map, of: String, default: () => new Map() }
}, { 
  timestamps: true 
});

export default mongoose.models.JourneyEvent || mongoose.model('JourneyEvent', JourneyEventSchema);
