import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

// My transactions
router.get('/me', requireAuth, async (req, res) => {
  const list = await Transaction.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

export default router;
