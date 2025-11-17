import express from 'express';
import Feedback from '../models/Feedback.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Submit feedback
router.post('/', requireAuth, async (req, res) => {
  const { course, teacher, rating, comment } = req.body || {};
  if (!course || !teacher || typeof rating !== 'number') return res.status(400).json({ error: 'course, teacher, rating required' });
  const item = await Feedback.create({
    userId: req.user.id,
    username: req.user.username,
    course,
    teacher,
    rating,
    comment: comment || '',
  });
  res.json(item);
});

// My feedback
router.get('/me', requireAuth, async (req, res) => {
  const list = await Feedback.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

export default router;
