import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import accountRoutes from './routes/account.js';
import adminRoutes from './routes/admin.js';
import txRoutes from './routes/transactions.js';

dotenv.config();

const app = express();
app.use(cors({ origin: ['http://localhost:5177', 'http://localhost:5173'], credentials: false }));
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/banking';
const PORT = process.env.PORT || 5004;

await mongoose.connect(MONGO_URI);

app.get('/', (_req, res) => res.json({ ok: true, service: 'banking-mern' }));
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/transactions', txRoutes);

app.listen(PORT, () => console.log(`Banking API running on http://localhost:${PORT}`));
