import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './lib/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import planRoutes from './routes/planRoutes.js';
import membershipRoutes from './routes/membershipRoutes.js';
import checkinRoutes from './routes/checkinRoutes.js';

const app = express();

const PORT = process.env.PORT || 4100;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5174';

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/memberships', membershipRoutes);
app.use('/api/checkins', checkinRoutes);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`API listening http://localhost:${PORT}`));
}).catch((e) => {
  console.error('DB connection error', e);
  process.exit(1);
});
