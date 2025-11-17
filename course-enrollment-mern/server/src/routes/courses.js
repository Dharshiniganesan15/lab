import express from 'express';
import Course from '../models/Course.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public list and details
router.get('/', async (_req, res) => {
  const list = await Course.find().sort({ createdAt: -1 });
  res.json(list);
});
router.get('/:id', async (req, res) => {
  const c = await Course.findById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json(c);
});

// Admin CRUD
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { title, description, syllabus = [], batches = [] } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title required' });
  const c = await Course.create({ title, description: description || '', syllabus, batches });
  res.json(c);
});
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { title, description, syllabus, batches } = req.body || {};
  const c = await Course.findById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  if (title !== undefined) c.title = title;
  if (description !== undefined) c.description = description;
  if (syllabus !== undefined) c.syllabus = syllabus;
  if (batches !== undefined) c.batches = batches;
  await c.save();
  res.json(c);
});
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const c = await Course.findByIdAndDelete(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
