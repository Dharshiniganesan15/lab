import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  dueDate: { type: Date },
  maxMarks: { type: Number, default: 100 }
}, { timestamps: true });

export default mongoose.model('Assignment', assignmentSchema);
