import { Router } from 'express';
import Donation from './Donation.js';
import { authRequired } from './auth.js';

const router = Router();

// User: Make donation
router.post('/', authRequired, async (req, res) => {
  try {
    const donation = await Donation.create({ ...req.body, donor: req.user.id });
    res.status(201).json(donation);
  } catch (e) {
    res.status(400).json({ message: 'Donation failed', error: e.message });
  }
});

// Admin: Get all donations
router.get('/', authRequired, async (req, res) => {
  try {
    const donations = await Donation.find().populate('donor', 'name email');
    res.json(donations);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get donations' });
  }
});

export default router;
