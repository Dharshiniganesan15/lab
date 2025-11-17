import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  filePath: { type: String, required: true },
  originalName: { type: String, required: true },
  grade: { type: Number, default: null },
  feedback: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema);
