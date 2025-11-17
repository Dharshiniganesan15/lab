import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  number: { type: Number, required: true },
  occupied: { type: Boolean, default: false },
  occupant: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.model('Seat', seatSchema);
