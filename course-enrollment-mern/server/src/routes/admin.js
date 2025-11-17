import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import Enrollment from '../models/Enrollment.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

// List all enrollments (optionally filter by status)
router.get('/enrollments', async (req, res) => {
  const { status } = req.query;
  const q = status ? { status } : {};
  const list = await Enrollment.find(q).sort({ createdAt: -1 });
  res.json(list);
});

// Approve enrollment
router.post('/enrollments/:id/approve', async (req, res) => {
  const e = await Enrollment.findById(req.params.id);
  if (!e) return res.status(404).json({ error: 'Not found' });
  e.status = 'approved';
  await e.save();
  res.json(e);
});

// Reject enrollment
router.post('/enrollments/:id/reject', async (req, res) => {
  const e = await Enrollment.findById(req.params.id);
  if (!e) return res.status(404).json({ error: 'Not found' });
  e.status = 'rejected';
  await e.save();
  res.json(e);
});

export default router;
