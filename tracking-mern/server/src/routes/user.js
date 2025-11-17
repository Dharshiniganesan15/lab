import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Project from '../models/Project.js';

const router = express.Router();

// Get projects assigned to the current user
router.get('/projects', requireAuth, async (req, res) => {
  const list = await Project.find({ assignedUsers: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

// Update a milestone of a project assigned to the current user
// body: { index, status?, percent?, notes? }
router.patch('/projects/:id/milestones', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { index, status, percent, notes } = req.body || {};
  const p = await Project.findOne({ _id: id, assignedUsers: req.user.id });
  if (!p) return res.status(404).json({ error: 'Project not found or not assigned' });
  if (typeof index !== 'number' || index < 0 || index >= p.milestones.length) {
    return res.status(400).json({ error: 'Invalid milestone index' });
  }
  const m = p.milestones[index];
  if (status !== undefined) m.status = status;
  if (percent !== undefined) m.percent = Math.max(0, Math.min(100, Number(percent)));
  if (notes !== undefined) m.notes = notes;
  await p.save();
  res.json(p);
});

export default router;
