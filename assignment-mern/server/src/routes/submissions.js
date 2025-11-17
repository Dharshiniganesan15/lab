import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { requireAuth } from '../middleware/auth.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + '-' + Math.random().toString(36).slice(2,10);
    const safeBase = (file.originalname || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, unique + '-' + safeBase);
  }
});
const upload = multer({ storage });

const router = express.Router();

// Upload submission (multipart/form-data with field "file")
router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  const { assignmentId } = req.body || {};
  if (!assignmentId) return res.status(400).json({ error: 'assignmentId required' });
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
  if (!req.file) return res.status(400).json({ error: 'file required' });

  const submission = await Submission.create({
    assignmentId,
    userId: req.user.id,
    username: req.user.username,
    filePath: req.file.filename, // store filename only
    originalName: req.file.originalname || req.file.filename,
  });
  res.json(submission);
});

// List my submissions
router.get('/me', requireAuth, async (req, res) => {
  const list = await Submission.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

export default router;
