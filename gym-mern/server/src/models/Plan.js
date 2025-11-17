import mongoose from 'mongoose';

const dayItemSchema = new mongoose.Schema(
  {
    exercise: { type: String, required: true },
    sets: { type: Number, default: 3 },
    reps: { type: Number, default: 10 },
  },
  { _id: false }
);

const daySchema = new mongoose.Schema(
  {
    day: { type: String, enum: ['mon','tue','wed','thu','fri','sat','sun'], required: true },
    items: { type: [dayItemSchema], default: [] },
  },
  { _id: false }
);

const planSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    days: { type: [daySchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Plan', planSchema);
