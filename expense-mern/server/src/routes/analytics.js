import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Expense from '../models/Expense.js';

const router = express.Router();

// My analytics: totals by category and by month (YYYY-MM)
router.get('/me', requireAuth, async (req, res) => {
  const items = await Expense.find({ userId: req.user.id });
  const byCategory = {};
  const byMonth = {};
  let total = 0;
  for(const e of items){
    total += e.amount;
    const cat = e.category || 'general';
    byCategory[cat] = (byCategory[cat] || 0) + e.amount;
    const d = new Date(e.date || e.createdAt);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}`;
    byMonth[key] = (byMonth[key] || 0) + e.amount;
  }
  res.json({ total, byCategory, byMonth });
});

export default router;
