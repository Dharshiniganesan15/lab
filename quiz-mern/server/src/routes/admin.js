import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

// List all attempts (optional filter by quizId)
router.get('/attempts', async (req, res) => {
  const { quizId } = req.query;
  const q = quizId ? { quizId } : {};
  const list = await Attempt.find(q).sort({ createdAt: -1 });
  res.json(list);
});

// Basic analytics: total quizzes, total attempts, average score per quiz
router.get('/stats', async (_req, res) => {
  const [quizzes, attempts] = await Promise.all([ Quiz.find(), Attempt.find() ]);
  const totalQuizzes = quizzes.length;
  const totalAttempts = attempts.length;
  const avgScoreByQuiz = {};
  attempts.forEach(a => {
    const key = a.quizId.toString();
    avgScoreByQuiz[key] = avgScoreByQuiz[key] || { sum: 0, count: 0 };
    avgScoreByQuiz[key].sum += a.score; avgScoreByQuiz[key].count += 1;
  });
  const normalized = Object.fromEntries(
    Object.entries(avgScoreByQuiz).map(([k, v]) => [k, v.count ? v.sum / v.count : 0])
  );
  res.json({ totalQuizzes, totalAttempts, avgScoreByQuiz: normalized });
});

export default router;
