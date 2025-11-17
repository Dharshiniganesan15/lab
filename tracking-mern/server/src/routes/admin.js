import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import User from '../models/User.js';
import Project from '../models/Project.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

// List all users
router.get('/users', async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users.map(u => ({ id: u._id.toString(), username: u.username, role: u.role })));
});

// Projects CRUD
router.get('/projects', async (_req, res) => {
  const list = await Project.find().sort({ createdAt: -1 });
  res.json(list);
});

router.post('/projects', async (req, res) => {
  const { title, description = '', milestones = [] } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title required' });
  const p = await Project.create({ title, description, milestones, assignedUsers: [] });
  res.json(p);
});

router.put('/projects/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, milestones } = req.body || {};
  const p = await Project.findById(id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (title !== undefined) p.title = title;
  if (description !== undefined) p.description = description;
  if (milestones !== undefined) p.milestones = milestones;
  await p.save();
  res.json(p);
});

router.delete('/projects/:id', async (req, res) => {
  const { id } = req.params;
  const p = await Project.findByIdAndDelete(id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Assign users to a project
router.post('/projects/:id/assign', async (req, res) => {
  const { id } = req.params;
  const { userIds } = req.body || {};
  if (!Array.isArray(userIds)) return res.status(400).json({ error: 'userIds[] required' });
  const p = await Project.findById(id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  p.assignedUsers = userIds; await p.save();
  res.json(p);
});

// Analytics: average milestone percent per project and status counts
router.get('/analytics', async (_req, res) => {
  const projects = await Project.find();
  const avgPercentByProject = {};
  const statusCounts = { pending: 0, in_progress: 0, done: 0 };
  projects.forEach(p => {
    if (Array.isArray(p.milestones) && p.milestones.length) {
      const sum = p.milestones.reduce((s, m) => s + (m.percent || 0), 0);
      avgPercentByProject[p._id.toString()] = sum / p.milestones.length;
      p.milestones.forEach(m => { if (m.status && statusCounts[m.status] !== undefined) statusCounts[m.status]++; });
    } else {
      avgPercentByProject[p._id.toString()] = 0;
    }
  });
  res.json({ totalProjects: projects.length, avgPercentByProject, statusCounts });
});

export default router;
