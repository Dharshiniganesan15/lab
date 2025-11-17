import express from 'express';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/users', async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users.map(u => ({ id: u._id.toString(), username: u.username, role: u.role })));
});

router.get('/feedback', async (_req, res) => {
  const list = await Feedback.find().sort({ createdAt: -1 });
  res.json(list);
});

router.delete('/feedback/:id', async (req, res) => {
  const { id } = req.params;
  const removed = await Feedback.findByIdAndDelete(id);
  if (!removed) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

router.get('/stats', async (_req, res) => {
  const [users, fb] = await Promise.all([ User.countDocuments(), Feedback.find() ]);
  const totalUsers = users;
  const totalFeedback = fb.length;
  const avgByCourse = {};
  const avgByTeacher = {};
  const byDay = {};
  fb.forEach(f => {
    avgByCourse[f.course] = avgByCourse[f.course] || { sum: 0, count: 0 };
    avgByCourse[f.course].sum += f.rating; avgByCourse[f.course].count += 1;
    avgByTeacher[f.teacher] = avgByTeacher[f.teacher] || { sum: 0, count: 0 };
    avgByTeacher[f.teacher].sum += f.rating; avgByTeacher[f.teacher].count += 1;
    const day = f.createdAt.toISOString().slice(0,10);
    byDay[day] = (byDay[day] || 0) + 1;
  });
  const norm = o => Object.fromEntries(Object.entries(o).map(([k,v]) => [k, v.count ? v.sum / v.count : 0]));
  res.json({ totalUsers, totalFeedback, avgRatingByCourse: norm(avgByCourse), avgRatingByTeacher: norm(avgByTeacher), feedbackByDay: byDay });
});

export default router;
