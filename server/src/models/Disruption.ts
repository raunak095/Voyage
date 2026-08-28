import mongoose, { Schema } from 'mongoose';

const DisruptionSchema = new Schema({
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', required: true, index: true },
  segment: { type: Schema.Types.ObjectId, ref: 'JourneySegment', required: true, index: true },
  type: { 
    type: String, 
    enum: ['delay', 'cancellation', 'missed_connection', 'weather', 'strike'], 
    required: true 
  },
  severity: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'medium',
    index: true 
  },
  description: { type: String, required: true },
  detectedAt: { type: Date, default: Date.now, required: true },
  expectedImpact: { type: String, default: '' },
  actualImpact: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['detected', 'mitigating', 'resolved'], 
    default: 'detected',
    index: true 
  },
  source: { 
    type: String, 
    enum: ['system', 'user', 'ai'], 
    default: 'system' 
  },
  metadata: { type: Map, of: String, default: () => new Map() }
}, { 
  timestamps: true 
});

export default mongoose.models.Disruption || mongoose.model('Disruption', DisruptionSchema);
