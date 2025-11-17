import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema({
  name: { type: String, required: true },
  targetDate: { type: Date },
  status: { type: String, enum: ['pending','in_progress','done'], default: 'pending' },
  percent: { type: Number, min: 0, max: 100, default: 0 },
  notes: { type: String, default: '' }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  assignedUsers: { type: [mongoose.Schema.Types.ObjectId], ref: 'User', default: [] },
  milestones: { type: [milestoneSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
