import express from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const dataDir = path.join(__dirname, 'data');
const usersFile = path.join(dataDir, 'users.json');
const feedbackFile = path.join(dataDir, 'feedback.json');

async function ensureDataFiles(){
  await fs.mkdir(dataDir, { recursive: true });
  const ensure = async (f, init='[]')=>{ try{ await fs.access(f); }catch{ await fs.writeFile(f, init); } };
  await Promise.all([
    ensure(usersFile, '[]'),
    ensure(feedbackFile, '[]'),
  ]);
}

async function readJSON(file){
  const t = await fs.readFile(file, 'utf8');
  return JSON.parse(t || '[]');
}
async function writeJSON(file, data){
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
function genId(prefix='id'){ return `${prefix}_${Math.random().toString(36).slice(2,10)}`; }

// Simple token auth
const SECRET = 'dev-secret';
function hashPassword(pw){ return crypto.createHash('sha256').update(pw).digest('hex'); }
function makeToken(payload){
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
function verifyToken(token){
  if(!token) return null;
  const [body, sig] = token.split('.');
  if(!body || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if(expected !== sig) return null;
  try{ return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); }catch{ return null; }
}

app.use((req, _res, next)=>{
  const h = req.headers['authorization'] || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  req.user = verifyToken(token);
  next();
});

function requireAuth(req, res, next){ if(!req.user) return res.status(401).json({ error:'Unauthorized' }); next(); }
function requireAdmin(req, res, next){ if(!req.user || req.user.role !== 'admin') return res.status(403).json({ error:'Admin only' }); next(); }

// Auth
app.post('/api/auth/register', async (req, res)=>{
  const { username, password, role } = req.body || {};
  if(!username || !password) return res.status(400).json({ error:'username and password required' });
  const users = await readJSON(usersFile);
  if(users.find(u=>u.username===username)) return res.status(400).json({ error:'Username taken' });
  const anyAdmin = users.some(u=>u.role==='admin');
  const newUser = { id: genId('user'), username, passwordHash: hashPassword(password), role: anyAdmin ? (role==='admin'?'admin':'user') : 'admin' };
  users.push(newUser); await writeJSON(usersFile, users);
  const token = makeToken({ id:newUser.id, username:newUser.username, role:newUser.role });
  res.json({ token, user: { id:newUser.id, username:newUser.username, role:newUser.role } });
});
app.post('/api/auth/login', async (req, res)=>{
  const { username, password } = req.body || {};
  if(!username || !password) return res.status(400).json({ error:'username and password required' });
  const users = await readJSON(usersFile);
  const u = users.find(x=> x.username===username && x.passwordHash===hashPassword(password));
  if(!u) return res.status(401).json({ error:'Invalid credentials' });
  const token = makeToken({ id:u.id, username:u.username, role:u.role });
  res.json({ token, user: { id:u.id, username:u.username, role:u.role } });
});

// Feedback: submit & my history
app.post('/api/feedback', requireAuth, async (req, res)=>{
  const { course, teacher, rating, comment } = req.body || {};
  if(!course || !teacher || typeof rating !== 'number') return res.status(400).json({ error:'course, teacher, rating required' });
  const fb = await readJSON(feedbackFile);
  const item = { id: genId('fb'), userId: req.user.id, username: req.user.username, course, teacher, rating, comment: comment||'', createdAt: new Date().toISOString() };
  fb.push(item); await writeJSON(feedbackFile, fb);
  res.json(item);
});
app.get('/api/feedback/me', requireAuth, async (req, res)=>{
  const fb = await readJSON(feedbackFile);
  res.json(fb.filter(x=> x.userId === req.user.id));
});

// Admin management
app.get('/api/users', requireAdmin, async (_req, res)=>{ res.json(await readJSON(usersFile)); });
app.get('/api/feedback', requireAdmin, async (_req, res)=>{ res.json(await readJSON(feedbackFile)); });
app.delete('/api/feedback/:id', requireAdmin, async (req, res)=>{
  const { id } = req.params; const fb = await readJSON(feedbackFile);
  const i = fb.findIndex(x=>x.id===id); if(i===-1) return res.status(404).json({ error:'Not found' });
  const [removed] = fb.splice(i,1); await writeJSON(feedbackFile, fb); res.json(removed);
});

// Stats/Reports
app.get('/api/stats', requireAdmin, async (_req, res)=>{
  const [users, fb] = await Promise.all([ readJSON(usersFile), readJSON(feedbackFile) ]);
  const totalUsers = users.length;
  const totalFeedback = fb.length;
  const avgByCourse = {};
  const avgByTeacher = {};
  const byDay = {};
  fb.forEach(f=>{
    avgByCourse[f.course] = avgByCourse[f.course] || { sum:0, count:0 };
    avgByCourse[f.course].sum += f.rating; avgByCourse[f.course].count += 1;
    avgByTeacher[f.teacher] = avgByTeacher[f.teacher] || { sum:0, count:0 };
    avgByTeacher[f.teacher].sum += f.rating; avgByTeacher[f.teacher].count += 1;
    const day = f.createdAt.slice(0,10);
    byDay[day] = (byDay[day]||0) + 1;
  });
  const normalize = o=> Object.fromEntries(Object.entries(o).map(([k,v])=>[k, v.count? v.sum/v.count : 0]));
  res.json({ totalUsers, totalFeedback, avgRatingByCourse: normalize(avgByCourse), avgRatingByTeacher: normalize(avgByTeacher), feedbackByDay: byDay });
});

// Pages
app.get('/', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/admin', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/login', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'register.html')));

const PORT = process.env.PORT || 3002;
await ensureDataFiles();
app.listen(PORT, ()=> console.log(`Feedback server running on http://localhost:${PORT}`));
