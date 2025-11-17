import express from 'express';
import Quiz from '../models/Quiz.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public: list and details
router.get('/', async (_req, res) => {
  const list = await Quiz.find().sort({ createdAt: -1 });
  res.json(list);
});
router.get('/:id', async (req, res) => {
  const qz = await Quiz.findById(req.params.id);
  if (!qz) return res.status(404).json({ error: 'Not found' });
  res.json(qz);
});

// Admin: CRUD
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { title, description = '', durationMinutes = 10, questions = [] } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title required' });
  const totalMarks = (questions || []).reduce((s, q) => s + (q.marks || 1), 0);
  const qz = await Quiz.create({ title, description, durationMinutes, questions, totalMarks });
  res.json(qz);
});
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { title, description, durationMinutes, questions } = req.body || {};
  const qz = await Quiz.findById(req.params.id);
  if (!qz) return res.status(404).json({ error: 'Not found' });
  if (title !== undefined) qz.title = title;
  if (description !== undefined) qz.description = description;
  if (durationMinutes !== undefined) qz.durationMinutes = durationMinutes;
  if (questions !== undefined) {
    qz.questions = questions;
    qz.totalMarks = (questions || []).reduce((s, q) => s + (q.marks || 1), 0);
  }
  await qz.save();
  res.json(qz);
});
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const qz = await Quiz.findByIdAndDelete(req.params.id);
  if (!qz) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
