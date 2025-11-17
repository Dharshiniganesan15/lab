import { Router } from 'express';
import Room from './Room.js';
import { authRequired, requireRoles } from './auth.js';

const router = Router();

// Admin/Manager: Create room
router.post('/', authRequired, requireRoles('admin', 'manager'), async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (e) {
    res.status(400).json({ message: 'Room creation failed', error: e.message });
  }
});

// Get all rooms
router.get('/', authRequired, async (_req, res) => {
  try {
    const rooms = await Room.find();
    res.json(rooms);
  } catch (e) {
    res.status(500).json({ message: 'Failed to get rooms' });
  }
});

// Admin/Manager: Update room
router.put('/:id', authRequired, requireRoles('admin', 'manager'), async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (e) {
    res.status(400).json({ message: 'Room update failed' });
  }
});

// Admin/Manager: Delete room
router.delete('/:id', authRequired, requireRoles('admin', 'manager'), async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (e) {
    res.status(400).json({ message: 'Room deletion failed' });
  }
});

export default router;
