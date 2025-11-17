import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Expense from '../models/Expense.js';

const router = express.Router();

// List my expenses with optional filters: from, to (YYYY-MM-DD), category
router.get('/', requireAuth, async (req, res) => {
  const { from, to, category } = req.query;
  const q = { userId: req.user.id };
  if (category) q.category = category;
  if (from || to) {
    q.date = {};
    if (from) q.date.$gte = new Date(from + 'T00:00:00Z');
    if (to) q.date.$lte = new Date(to + 'T23:59:59Z');
  }
  const list = await Expense.find(q).sort({ date: -1, createdAt: -1 });
  res.json(list);
});

// Create expense
router.post('/', requireAuth, async (req, res) => {
  const { amount, category = 'general', note = '', date } = req.body || {};
  const amt = Number(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'amount must be > 0' });
  const e = await Expense.create({ userId: req.user.id, amount: amt, category, note, date: date ? new Date(date) : new Date() });
  res.json(e);
});

// Update expense
router.put('/:id', requireAuth, async (req, res) => {
  const e = await Expense.findOne({ _id: req.params.id, userId: req.user.id });
  if (!e) return res.status(404).json({ error: 'Not found' });
  const { amount, category, note, date } = req.body || {};
  if (amount !== undefined) e.amount = Number(amount);
  if (category !== undefined) e.category = category;
  if (note !== undefined) e.note = note;
  if (date !== undefined) e.date = new Date(date);
  await e.save();
  res.json(e);
});

// Delete expense
router.delete('/:id', requireAuth, async (req, res) => {
  const e = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!e) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
