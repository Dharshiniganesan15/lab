import { Router } from 'express';
import Proposal from './Proposal.js';
import { authRequired } from './auth.js';

const router = Router();

// User: Submit proposal
router.post('/', authRequired, async (req, res) => {
  try {
    const proposal = await Proposal.create({ ...req.body, user: req.user.id });
    res.status(201).json(proposal);
  } catch (e) {
    res.status(400).json({ message: 'Proposal submission failed', error: e.message });
  }
});

// Get proposals for a job
router.get('/job/:jobId', async (req, res) => {
  try {
    const proposals = await Proposal.find({ job: req.params.jobId }).populate('user', 'name email');
    res.json(proposals);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get proposals' });
  }
});

export default router;
