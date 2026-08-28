import mongoose, { Schema } from 'mongoose';

const TravelDocumentSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', index: true },
  type: { 
    type: String, 
    enum: ['passport', 'visa', 'ticket', 'insurance', 'other'], 
    default: 'other',
    index: true 
  },
  title: { type: String, required: true },
  reference: { type: String, default: '' }, // Reference ID, number, or attachment URL
  metadata: { type: Map, of: String, default: () => new Map() }
}, { 
  timestamps: true 
});

export default mongoose.models.TravelDocument || mongoose.model('TravelDocument', TravelDocumentSchema);
