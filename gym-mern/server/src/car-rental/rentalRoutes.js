import { Router } from 'express';
import Rental from './Rental.js';
import Car from './Car.js';
import { authRequired, requireRoles } from './auth.js';

const router = Router();

// User: Create rental (book car)
router.post('/', authRequired, requireRoles('user'), async (req, res) => {
  try {
    const { car: carId, startDate, endDate } = req.body;
    const car = await Car.findById(carId);
    if (!car || !car.available) return res.status(400).json({ message: 'Car not available' });
    const totalDays = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) + 1;
    const totalCost = totalDays * car.pricePerDay;
    const rental = await Rental.create({ user: req.user.id, car: carId, startDate, endDate, totalCost });
    car.available = false;
    await car.save();
    res.status(201).json(rental);
  } catch (e) {
    res.status(400).json({ message: 'Rental creation failed', error: e.message });
  }
});

// User: Get my rentals
router.get('/my', authRequired, requireRoles('user'), async (req, res) => {
  try {
    const rentals = await Rental.find({ user: req.user.id }).populate('car');
    res.json(rentals);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get rentals' });
  }
});

// Admin: Get all rentals
router.get('/', authRequired, requireRoles('admin'), async (_req, res) => {
  try {
    const rentals = await Rental.find().populate('car user');
    res.json(rentals);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get rentals' });
  }
});

// Admin: Update rental status
router.put('/:id', authRequired, requireRoles('admin'), async (req, res) => {
  try {
    const rental = await Rental.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!rental) return res.status(404).json({ message: 'Rental not found' });
    res.json(rental);
  } catch (e) {
    res.status(400).json({ message: 'Rental update failed' });
  }
});

export default router;
