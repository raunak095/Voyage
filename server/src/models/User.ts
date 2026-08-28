import mongoose, { Schema } from 'mongoose';
import { TravelPreferenceSchema } from './TravelPreference.js';

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true,
    index: true 
  },
  passwordHash: { type: String, required: true },
  onboarded: { type: Boolean, default: false },
  profile: {
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    bio: { type: String, default: '' }
  },
  travelPreferences: { 
    type: TravelPreferenceSchema, 
    default: () => ({}) 
  },
  notificationPreferences: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    sms: { type: Boolean, default: false }
  },
  accessibilityPreferences: [{ type: String }]
}, { 
  timestamps: true 
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
