import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import User from '../models/User.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

// Users list with balances
router.get('/users', async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  const accounts = await Account.find();
  const balMap = Object.fromEntries(accounts.map(a => [a.userId.toString(), a.balance]));
  res.json(users.map(u => ({ id: u._id.toString(), username: u.username, role: u.role, balance: balMap[u._id.toString()] ?? 0 })));
});

// All transactions (optional status filter)
router.get('/transactions', async (req, res) => {
  const { status } = req.query;
  const q = status ? { status } : {};
  const list = await Transaction.find(q).sort({ createdAt: -1 });
  res.json(list);
});

router.post('/transactions/:id/approve', async (req, res) => {
  const t = await Transaction.findById(req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  t.status = 'approved';
  await t.save();
  res.json(t);
});

router.post('/transactions/:id/flag', async (req, res) => {
  const t = await Transaction.findById(req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  t.status = 'flagged';
  await t.save();
  res.json(t);
});

export default router;
