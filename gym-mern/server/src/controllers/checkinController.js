import CheckIn from '../models/CheckIn.js';

export async function createCheckIn(req, res) {
  try {
    const userId = req.body.user || req.user.id; // receptionist may pass user, member self uses token
    const notes = req.body.notes || '';
    const c = await CheckIn.create({ user: userId, notes, method: 'manual' });
    res.status(201).json(c);
  } catch (e) {
    res.status(500).json({ message: 'Create check-in failed' });
  }
}

export async function listCheckIns(req, res) {
  try {
    const q = {};
    if (req.query.user) q.user = req.query.user;
    const list = await CheckIn.find(q).populate('user', 'name email role').sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: 'List check-ins failed' });
  }
}
