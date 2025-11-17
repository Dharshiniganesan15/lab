import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionIndex: { type: Number, required: true },
  selectedIndex: { type: Number, required: true },
  correct: { type: Boolean, required: true },
  marksAwarded: { type: Number, required: true }
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  answers: { type: [answerSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Attempt', attemptSchema);
