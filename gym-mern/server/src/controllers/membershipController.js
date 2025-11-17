import Membership from '../models/Membership.js';

export async function createMembership(req, res) {
  try {
    const { user, plan, startDate, endDate } = req.body;
    if (!user || !startDate || !endDate) return res.status(400).json({ message: 'user, startDate, endDate required' });
    const m = await Membership.create({ user, plan: plan || undefined, startDate: new Date(startDate), endDate: new Date(endDate), status: 'active' });
    res.status(201).json(m);
  } catch (e) {
    res.status(500).json({ message: 'Create membership failed' });
  }
}

export async function getSelfMembership(req, res) {
  try {
    const m = await Membership.findOne({ user: req.user.id }).populate('plan', 'title days').sort({ endDate: -1 });
    if (!m) return res.json(null);
    res.json(m);
  } catch (e) {
    res.status(500).json({ message: 'Get membership failed' });
  }
}

export async function listMemberships(req, res) {
  try {
    const q = {};
    if (req.query.user) q.user = req.query.user;
    const ms = await Membership.find(q).populate('user', 'name email role').populate('plan', 'title').sort({ createdAt: -1 });
    res.json(ms);
  } catch (e) {
    res.status(500).json({ message: 'List memberships failed' });
  }
}

export async function updateMembership(req, res) {
  try {
    const m = await Membership.findById(req.params.id);
    if (!m) return res.status(404).json({ message: 'Not found' });
    const fields = ['plan', 'startDate', 'endDate', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) m[f] = f.includes('Date') ? new Date(req.body[f]) : req.body[f];
    });
    await m.save();
    res.json(m);
  } catch (e) {
    res.status(500).json({ message: 'Update membership failed' });
  }
}
