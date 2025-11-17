import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import feedbackRoutes from './routes/feedback.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
app.use(cors({ origin: ['http://localhost:5173'], credentials: false }));
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_feedback';
const PORT = process.env.PORT || 5000;

await mongoose.connect(MONGO_URI, { dbName: undefined });

app.get('/', (_req, res) => res.json({ ok: true, service: 'student-feedback-mern' }));
app.use('/api/auth', authRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => console.log(`MERN Feedback API running on http://localhost:${PORT}`));
