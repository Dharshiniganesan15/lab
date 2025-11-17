import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
app.use(cors({ origin: ['http://localhost:5178', 'http://localhost:5173'], credentials: false }));
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tracking';
const PORT = process.env.PORT || 5005;

await mongoose.connect(MONGO_URI);

app.get('/', (_req, res) => res.json({ ok: true, service: 'tracking-mern' }));
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => console.log(`Tracking API running on http://localhost:${PORT}`));
