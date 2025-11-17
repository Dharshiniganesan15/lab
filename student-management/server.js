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
const studentsFile = path.join(dataDir, 'students.json');
const attendanceFile = path.join(dataDir, 'attendance.json');
const gradesFile = path.join(dataDir, 'grades.json');
const updatesFile = path.join(dataDir, 'update_requests.json');

async function ensureDataFiles(){
  await fs.mkdir(dataDir, { recursive: true });
  const ensure = async (f, init='[]')=> { try{ await fs.access(f); } catch{ await fs.writeFile(f, init); } };
  await ensure(usersFile, '[]');
  await ensure(studentsFile, '[]');
  await ensure(attendanceFile, '[]');
  await ensure(gradesFile, '[]');
  await ensure(updatesFile, '[]');
}

async function readJSON(file){
  const t = await fs.readFile(file, 'utf8');
  return JSON.parse(t || '[]');
}
async function writeJSON(file, data){
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
function genId(prefix='id'){ return `${prefix}_${Math.random().toString(36).slice(2,10)}`; }

// Simple token auth (dev only)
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
  try { return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
}

app.use((req, _res, next)=>{
  const h = req.headers['authorization'] || '';
  const token = h.startsWith('Bearer ')? h.slice(7): null;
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

// Students CRUD (admin)
app.get('/api/students', requireAdmin, async (req, res)=>{
  res.json(await readJSON(studentsFile));
});
// Fetch single student by id (rollNo) for authenticated users
app.get('/api/students/:id', requireAuth, async (req, res)=>{
  const { id } = req.params;
  const students = await readJSON(studentsFile);
  const s = students.find(st=> st.id === id);
  if(!s) return res.status(404).json({ error:'Not found' });
  res.json(s);
});
app.post('/api/students', requireAdmin, async (req, res)=>{
  const { name, email, rollNo } = req.body || {};
  if(!name || !email || !rollNo) return res.status(400).json({ error:'name, email, rollNo required' });
  const students = await readJSON(studentsFile);
  if (students.some(st => st.rollNo === rollNo || st.id === rollNo)) {
    return res.status(400).json({ error: 'rollNo already exists' });
  }
  const s = { id: rollNo, name, email, rollNo };
  students.push(s); await writeJSON(studentsFile, students);
  res.json(s);
});
app.put('/api/students/:id', requireAdmin, async (req, res)=>{
  const { id } = req.params; const { name, email, rollNo } = req.body || {};
  const students = await readJSON(studentsFile);
  const i = students.findIndex(s=>s.id===id);
  if(i===-1) return res.status(404).json({ error:'Not found' });
  // If changing rollNo, ensure uniqueness and sync id
  if (rollNo && rollNo !== students[i].rollNo) {
    if (students.some((s, idx) => idx !== i && (s.rollNo === rollNo || s.id === rollNo))) {
      return res.status(400).json({ error: 'rollNo already exists' });
    }
    students[i] = { ...students[i], id: rollNo, rollNo };
  }
  students[i] = { ...students[i], name: name??students[i].name, email: email??students[i].email };
  await writeJSON(studentsFile, students); res.json(students[i]);
});
app.delete('/api/students/:id', requireAdmin, async (req, res)=>{
  const { id } = req.params; const students = await readJSON(studentsFile);
  const i = students.findIndex(s=>s.id===id); if(i===-1) return res.status(404).json({ error:'Not found' });
  const [removed] = students.splice(i,1); await writeJSON(studentsFile, students); res.json(removed);
});

// Attendance
// Record: { id, date (YYYY-MM-DD), studentId, status: 'present'|'absent' }
app.post('/api/attendance/mark', requireAdmin, async (req, res)=>{
  const { date, records } = req.body || {}; // records: [{studentId, status}]
  if(!date || !Array.isArray(records)) return res.status(400).json({ error:'date and records[] required' });
  const attendance = await readJSON(attendanceFile);
  records.forEach(r=> attendance.push({ id: genId('att'), date, studentId: r.studentId, status: r.status==='present'?'present':'absent' }));
  await writeJSON(attendanceFile, attendance);
  res.json({ ok:true, count: records.length });
});
app.get('/api/attendance/:studentId', requireAuth, async (req, res)=>{
  const { studentId } = req.params; const attendance = await readJSON(attendanceFile);
  res.json(attendance.filter(a=>a.studentId===studentId));
});

// Grades
// Record: { id, studentId, subject, score }
app.post('/api/grades/set', requireAdmin, async (req, res)=>{
  const { studentId, subject, score } = req.body || {};
  if(!studentId || !subject || typeof score !== 'number') return res.status(400).json({ error:'studentId, subject, score required' });
  const grades = await readJSON(gradesFile);
  // upsert by student+subject
  const i = grades.findIndex(g=>g.studentId===studentId && g.subject===subject);
  if(i===-1) grades.push({ id: genId('grd'), studentId, subject, score });
  else grades[i] = { ...grades[i], score };
  await writeJSON(gradesFile, grades);
  res.json({ ok:true });
});
app.get('/api/grades/:studentId', requireAuth, async (req, res)=>{
  const { studentId } = req.params; const grades = await readJSON(gradesFile);
  res.json(grades.filter(g=>g.studentId===studentId));
});

// Update info requests (student submit, admin approve)
// Request: { id, studentId, field, newValue, status, createdAt }
app.post('/api/updates/submit', requireAuth, async (req, res)=>{
  const { studentId, field, newValue } = req.body || {};
  if(!studentId || !field) return res.status(400).json({ error:'studentId and field required' });
  const updates = await readJSON(updatesFile);
  const reqItem = { id: genId('upd'), studentId, field, newValue, status:'pending', createdAt: new Date().toISOString() };
  updates.push(reqItem); await writeJSON(updatesFile, updates);
  res.json(reqItem);
});
app.get('/api/updates', requireAdmin, async (req, res)=>{
  res.json(await readJSON(updatesFile));
});
app.post('/api/updates/:id/approve', requireAdmin, async (req, res)=>{
  const { id } = req.params; const updates = await readJSON(updatesFile); const students = await readJSON(studentsFile);
  const i = updates.findIndex(u=>u.id===id); if(i===-1) return res.status(404).json({ error:'Request not found' });
  const ureq = updates[i];
  const si = students.findIndex(s=>s.id===ureq.studentId); if(si===-1) return res.status(404).json({ error:'Student not found' });
  students[si] = { ...students[si], [ureq.field]: ureq.newValue };
  updates[i] = { ...ureq, status:'approved' };
  await writeJSON(studentsFile, students); await writeJSON(updatesFile, updates);
  res.json(updates[i]);
});
app.post('/api/updates/:id/reject', requireAdmin, async (req, res)=>{
  const { id } = req.params; const updates = await readJSON(updatesFile);
  const i = updates.findIndex(u=>u.id===id); if(i===-1) return res.status(404).json({ error:'Request not found' });
  updates[i] = { ...updates[i], status:'rejected' };
  await writeJSON(updatesFile, updates); res.json(updates[i]);
});

// Reports summary (admin)
app.get('/api/reports/summary', requireAdmin, async (req, res)=>{
  const [students, attendance, grades] = await Promise.all([
    readJSON(studentsFile), readJSON(attendanceFile), readJSON(gradesFile)
  ]);
  const totalStudents = students.length;
  const attendanceByStudent = {};
  attendance.forEach(a=>{
    attendanceByStudent[a.studentId] = attendanceByStudent[a.studentId] || { present:0, absent:0 };
    attendanceByStudent[a.studentId][a.status]++;
  });
  const avgScoreByStudent = {};
  grades.forEach(g=>{
    avgScoreByStudent[g.studentId] = avgScoreByStudent[g.studentId] || { sum:0, count:0 };
    avgScoreByStudent[g.studentId].sum += g.score; avgScoreByStudent[g.studentId].count += 1;
  });
  const summary = { totalStudents, attendanceByStudent, avgScoreByStudent: Object.fromEntries(Object.entries(avgScoreByStudent).map(([k,v])=>[k, v.count? v.sum/v.count: 0])) };
  res.json(summary);
});

// Serve pages
app.get('/', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/admin', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/login', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res)=> res.sendFile(path.join(__dirname, 'public', 'register.html')));

const PORT = process.env.PORT || 3001;
await ensureDataFiles();
app.listen(PORT, ()=> console.log(`Student Mgmt server running on http://localhost:${PORT}`));
