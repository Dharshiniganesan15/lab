import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true },
  available: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Room', roomSchema);
