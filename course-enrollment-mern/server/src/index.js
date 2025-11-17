import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import enrollRoutes from './routes/enrollments.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: false }));
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/course_enrollment';
const PORT = process.env.PORT || 5001;

await mongoose.connect(MONGO_URI);

app.get('/', (_req, res) => res.json({ ok: true, service: 'course-enrollment-mern' }));
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enroll', enrollRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => console.log(`Course Enrollment API running on http://localhost:${PORT}`));
