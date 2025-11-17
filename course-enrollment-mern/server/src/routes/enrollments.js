import express from 'express';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// User: request enrollment
router.post('/', requireAuth, async (req, res) => {
  const { courseId } = req.body || {};
  if (!courseId) return res.status(400).json({ error: 'courseId required' });
  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  const existing = await Enrollment.findOne({ userId: req.user.id, courseId });
  if (existing && existing.status !== 'rejected') return res.status(400).json({ error: 'Already requested/enrolled' });
  const e = await Enrollment.create({ userId: req.user.id, username: req.user.username, courseId, status: 'pending' });
  res.json(e);
});

// User: my enrollments
router.get('/me', requireAuth, async (req, res) => {
  const list = await Enrollment.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

export default router;
