import express from 'express';
import Assignment from '../models/Assignment.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public list and details
router.get('/', async (_req, res) => {
  const list = await Assignment.find().sort({ createdAt: -1 });
  res.json(list);
});
router.get('/:id', async (req, res) => {
  const a = await Assignment.findById(req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  res.json(a);
});

// Admin CRUD
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { title, description = '', dueDate, maxMarks = 100 } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title required' });
  const a = await Assignment.create({ title, description, dueDate, maxMarks });
  res.json(a);
});
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { title, description, dueDate, maxMarks } = req.body || {};
  const a = await Assignment.findById(req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  if (title !== undefined) a.title = title;
  if (description !== undefined) a.description = description;
  if (dueDate !== undefined) a.dueDate = dueDate;
  if (maxMarks !== undefined) a.maxMarks = maxMarks;
  await a.save();
  res.json(a);
});
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const a = await Assignment.findByIdAndDelete(req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
