import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import expenseRoutes from './routes/expenses.js';
import analyticsRoutes from './routes/analytics.js';

dotenv.config();

const app = express();
app.use(cors({ origin: ['http://localhost:5179', 'http://localhost:5173'], credentials: false }));
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/expense_tracker';
const PORT = process.env.PORT || 5006;

await mongoose.connect(MONGO_URI);

app.get('/', (_req, res) => res.json({ ok: true, service: 'expense-mern' }));
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/analytics', analyticsRoutes);

app.listen(PORT, () => console.log(`Expense API running on http://localhost:${PORT}`));
