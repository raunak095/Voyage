import { Schema } from 'mongoose';

export const TravelPreferenceSchema = new Schema({
  travellerType: { type: String, default: 'solo' }, // e.g., solo, business, family, leisure
  budgetPreference: { type: String, default: 'mid' }, // e.g., budget, mid, luxury
  speedPreference: { type: String, default: 'balanced' }, // e.g., fastest, balanced, relaxed
  reliabilityPreference: { type: String, default: 'standard' }, // e.g., high, standard
  comfortPreference: { type: String, default: 'economy' }, // e.g., economy, premium, first
  transferPreference: { type: String, default: 'flexible' }, // e.g., direct, flexible, slow_ok
  transportPreferences: [{ type: String }], // e.g., ['flight', 'train', 'bus', 'taxi']
  notificationPreferences: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    sms: { type: Boolean, default: false }
  },
  accessibilityRequirements: [{ type: String }], // e.g., ['wheelchair', 'visual', 'auditory']
  sustainabilityPreference: { type: String, default: 'neutral' } // e.g., eco_friendly, neutral
}, { _id: false });
