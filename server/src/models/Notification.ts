import mongoose, { Schema } from 'mongoose';

const NotificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', index: true },
  type: { 
    type: String, 
    enum: ['disruption', 'recovery', 'update', 'system'], 
    default: 'system',
    index: true 
  },
  severity: { 
    type: String, 
    enum: ['info', 'warning', 'critical'], 
    default: 'info' 
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  action: { type: String, default: '' },
  read: { type: Boolean, default: false, index: true }
}, { 
  timestamps: true 
});

export default mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
