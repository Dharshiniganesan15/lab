import mongoose from 'mongoose';

const checkInSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    at: { type: Date, default: Date.now },
    method: { type: String, enum: ['manual'], default: 'manual' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('CheckIn', checkInSchema);
