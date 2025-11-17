import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

// Get my account (balance)
router.get('/', requireAuth, async (req, res) => {
  const acc = await Account.findOne({ userId: req.user.id });
  if (!acc) return res.json({ balance: 0 });
  res.json({ balance: acc.balance });
});

// Deposit (virtual) -> approved immediately
router.post('/deposit', requireAuth, async (req, res) => {
  const { amount } = req.body || {};
  const amt = Number(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'amount must be > 0' });
  const acc = await Account.findOneAndUpdate(
    { userId: req.user.id },
    { $inc: { balance: amt } },
    { upsert: true, new: true }
  );
  const txn = await Transaction.create({ userId: req.user.id, type: 'deposit', amount: amt, status: 'approved' });
  res.json({ balance: acc.balance, transaction: txn });
});

// Withdraw (virtual) -> approved if sufficient balance, else 400
router.post('/withdraw', requireAuth, async (req, res) => {
  const { amount } = req.body || {};
  const amt = Number(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'amount must be > 0' });
  const acc = await Account.findOne({ userId: req.user.id });
  const bal = acc?.balance || 0;
  if (bal < amt) return res.status(400).json({ error: 'insufficient balance' });
  acc.balance = bal - amt; await acc.save();
  const txn = await Transaction.create({ userId: req.user.id, type: 'withdraw', amount: amt, status: 'approved' });
  res.json({ balance: acc.balance, transaction: txn });
});

export default router;
