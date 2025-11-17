import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import { connectDB } from './db.js';
import authRoutes from './authRoutes.js';
import jobRoutes from './jobRoutes.js';
import proposalRoutes from './proposalRoutes.js';

const app = express();
const PORT = process.env.PORT || 4200;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5174';

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/proposals', proposalRoutes);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`API listening http://localhost:${PORT}`));
}).catch((e) => {
  console.error('DB connection error', e);
  process.exit(1);
});
