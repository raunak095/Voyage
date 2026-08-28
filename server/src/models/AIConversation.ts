import mongoose, { Schema } from 'mongoose';

const MessageSchema = new Schema({
  sender: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const AIConversationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  journey: { type: Schema.Types.ObjectId, ref: 'Journey', required: true, index: true },
  messages: [MessageSchema],
  context: { type: String, default: '' }
}, {
  timestamps: true
});

export default mongoose.models.AIConversation || mongoose.model('AIConversation', AIConversationSchema);
