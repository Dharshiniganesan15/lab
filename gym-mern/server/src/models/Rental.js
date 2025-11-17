import mongoose from 'mongoose';

const rentalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['booked', 'active', 'completed', 'cancelled'], default: 'booked' },
  totalCost: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model('Rental', rentalSchema);
