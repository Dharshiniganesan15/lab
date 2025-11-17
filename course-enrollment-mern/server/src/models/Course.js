import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema({
  name: { type: String, required: true },
  startDate: { type: Date },
  endDate: { type: Date }
}, { _id: false });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  syllabus: { type: [String], default: [] },
  batches: { type: [batchSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
