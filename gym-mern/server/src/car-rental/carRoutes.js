import { Router } from 'express';
import Car from './Car.js';
import { authRequired, requireRoles } from './auth.js';

const router = Router();

// Admin: Create car
router.post('/', authRequired, requireRoles('admin'), async (req, res) => {
  try {
    const car = await Car.create(req.body);
    res.status(201).json(car);
  } catch (e) {
    res.status(400).json({ message: 'Car creation failed', error: e.message });
  }
});

// Admin/User: Get all cars
router.get('/', authRequired, async (_req, res) => {
  try {
    const cars = await Car.find();
    res.json(cars);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get cars' });
  }
});

// Admin: Update car
router.put('/:id', authRequired, requireRoles('admin'), async (req, res) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (e) {
    res.status(400).json({ message: 'Car update failed' });
  }
});

// Admin: Delete car
router.delete('/:id', authRequired, requireRoles('admin'), async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json({ message: 'Car deleted' });
  } catch (e) {
    res.status(400).json({ message: 'Car deletion failed' });
  }
});

export default router;
