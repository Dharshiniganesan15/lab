import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Account from '../models/Account.js';
import { sign } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { username, password, role } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const exists = await User.findOne({ username });
  if (exists) return res.status(400).json({ error: 'Username taken' });
  const anyAdmin = await User.exists({ role: 'admin' });
  const user = await User.create({
    username,
    passwordHash: await bcrypt.hash(password, 10),
    role: anyAdmin ? (role === 'admin' ? 'admin' : 'user') : 'admin',
  });
  if (user.role === 'user') await Account.create({ userId: user._id, balance: 0 });
  const token = sign({ id: user._id.toString(), username: user.username, role: user.role });
  res.json({ token, user: { id: user._id.toString(), username: user.username, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const user = await User.findOne({ username });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  if (user.role === 'user') {
    const acc = await Account.findOne({ userId: user._id });
    if (!acc) await Account.create({ userId: user._id, balance: 0 });
  }
  const token = sign({ id: user._id.toString(), username: user.username, role: user.role });
  res.json({ token, user: { id: user._id.toString(), username: user.username, role: user.role } });
});

export default router;
