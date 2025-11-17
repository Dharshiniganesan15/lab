import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Quiz from '../models/Quiz.js';
import Attempt from '../models/Attempt.js';

const router = express.Router();

// Submit an attempt: body { quizId, answers: [{ questionIndex, selectedIndex }] }
router.post('/', requireAuth, async (req, res) => {
  const { quizId, answers } = req.body || {};
  if (!quizId || !Array.isArray(answers)) return res.status(400).json({ error: 'quizId and answers[] required' });
  const quiz = await Quiz.findById(quizId);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  // compute score
  const details = [];
  let score = 0; const total = quiz.totalMarks || quiz.questions.reduce((s,q)=>s+(q.marks||1),0);
  answers.forEach(a => {
    const q = quiz.questions[a.questionIndex];
    if (!q) return;
    const correct = Number(a.selectedIndex) === Number(q.correctIndex);
    const marks = correct ? (q.marks || 1) : 0;
    score += marks;
    details.push({ questionIndex: a.questionIndex, selectedIndex: a.selectedIndex, correct, marksAwarded: marks });
  });

  const attempt = await Attempt.create({
    userId: req.user.id,
    username: req.user.username,
    quizId,
    score,
    totalMarks: total,
    answers: details,
  });
  res.json(attempt);
});

// List my attempts
router.get('/me', requireAuth, async (req, res) => {
  const list = await Attempt.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

export default router;
