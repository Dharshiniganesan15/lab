import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');

const router = express.Router();

router.use(requireAuth, requireAdmin);

// List all submissions, optional filters: assignmentId, user
router.get('/submissions', async (req, res) => {
  const { assignmentId, username } = req.query;
  const q = {};
  if (assignmentId) q.assignmentId = assignmentId;
  if (username) q.username = username;
  const list = await Submission.find(q).sort({ createdAt: -1 });
  res.json(list);
});

// Grade a submission: { grade, feedback }
router.post('/submissions/:id/grade', async (req, res) => {
  const { id } = req.params;
  const { grade, feedback } = req.body || {};
  const sub = await Submission.findById(id);
  if (!sub) return res.status(404).json({ error: 'Not found' });
  if (grade !== undefined) sub.grade = Number(grade);
  if (feedback !== undefined) sub.feedback = feedback;
  await sub.save();
  res.json(sub);
});

// Download the submitted file
router.get('/submissions/:id/download', async (req, res) => {
  const { id } = req.params;
  const sub = await Submission.findById(id);
  if (!sub) return res.status(404).json({ error: 'Not found' });
  const filePath = path.join(uploadsDir, sub.filePath);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.setHeader('Content-Disposition', `attachment; filename="${sub.originalName}"`);
  res.sendFile(filePath);
});

// List assignments (admin view identical to public but here for convenience)
router.get('/assignments', async (_req, res) => {
  const list = await Assignment.find().sort({ createdAt: -1 });
  res.json(list);
});

export default router;
