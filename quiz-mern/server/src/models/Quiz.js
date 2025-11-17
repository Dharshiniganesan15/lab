import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true },
  marks: { type: Number, default: 1 }
}, { _id: false });

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  durationMinutes: { type: Number, default: 10 },
  totalMarks: { type: Number, default: 0 },
  questions: { type: [questionSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Quiz', quizSchema);
