import mongoose from 'mongoose';

const txnSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['deposit','withdraw'], required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['approved','pending','flagged'], default: 'approved' },
  note: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Transaction', txnSchema);
