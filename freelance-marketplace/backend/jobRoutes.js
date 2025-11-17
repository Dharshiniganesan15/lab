import { Router } from 'express';
import Job from './Job.js';
import { authRequired } from './auth.js';

const router = Router();

// User: Post job
router.post('/', authRequired, async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user.id });
    res.status(201).json(job);
  } catch (e) {
    res.status(400).json({ message: 'Job creation failed', error: e.message });
  }
});

// Get all jobs
router.get('/', async (_req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email');
    res.json(jobs);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get jobs' });
  }
});

export default router;
