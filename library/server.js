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
const booksFile = path.join(dataDir, 'books.json');
const requestsFile = path.join(dataDir, 'requests.json');
const usersFile = path.join(dataDir, 'users.json');

async function ensureDataFiles() {
  await fs.mkdir(dataDir, { recursive: true });
  try { await fs.access(booksFile); } catch { await fs.writeFile(booksFile, '[]'); }
  try { await fs.access(requestsFile); } catch { await fs.writeFile(requestsFile, '[]'); }
  try { await fs.access(usersFile); } catch { await fs.writeFile(usersFile, '[]'); }
}

async function readJSON(file) {
  const txt = await fs.readFile(file, 'utf8');
  return JSON.parse(txt || '[]');
}

async function writeJSON(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

function genId(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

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
async function readUsers(){ return readJSON(usersFile); }
async function writeUsers(users){ return writeJSON(usersFile, users); }

// Attach user from Authorization header
app.use((req, _res, next) => {
  const h = req.headers['authorization'] || '';
  const token = h.startsWith('Bearer ')? h.slice(7) : null;
  req.user = verifyToken(token);
  next();
});

function requireAuth(req, res, next){
  if(!req.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
}
function requireAdmin(req, res, next){
  if(!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

// Auth endpoints
app.post('/api/auth/register', async (req, res) => {
  const { username, password, role } = req.body || {};
  if(!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = await readUsers();
  if(users.find(u=>u.username === username)) return res.status(400).json({ error: 'Username taken' });
  const anyAdmin = users.some(u=>u.role === 'admin');
  const newUser = { id: genId('user'), username, passwordHash: hashPassword(password), role: anyAdmin ? (role === 'admin' ? 'admin' : 'user') : 'admin' };
  users.push(newUser);
  await writeUsers(users);
  const token = makeToken({ id: newUser.id, username: newUser.username, role: newUser.role });
  res.json({ token, user: { id: newUser.id, username: newUser.username, role: newUser.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body || {};
  if(!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = await readUsers();
  const u = users.find(x=> x.username === username && x.passwordHash === hashPassword(password));
  if(!u) return res.status(401).json({ error: 'Invalid credentials' });
  const token = makeToken({ id: u.id, username: u.username, role: u.role });
  res.json({ token, user: { id: u.id, username: u.username, role: u.role } });
});

// Books
app.get('/api/books', async (req, res) => {
  const q = (req.query.search || '').toString().toLowerCase();
  const books = await readJSON(booksFile);
  const filtered = q
    ? books.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q)
      )
    : books;
  res.json(filtered);
});

app.post('/api/books', requireAdmin, async (req, res) => {
  const { title, author, total } = req.body;
  if (!title || !author || typeof total !== 'number' || total < 0) {
    return res.status(400).json({ error: 'Invalid book payload' });
  }
  const books = await readJSON(booksFile);
  const book = { id: genId('book'), title, author, total, available: total };
  books.push(book);
  await writeJSON(booksFile, books);
  res.json(book);
});

app.put('/api/books/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, author, total } = req.body;
  const books = await readJSON(booksFile);
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const prev = books[idx];
  let available = prev.available;
  if (typeof total === 'number' && total >= 0) {
    // Adjust available relative to change in total but never below 0
    const diff = total - prev.total;
    available = Math.max(0, available + diff);
  }
  books[idx] = {
    ...prev,
    title: title ?? prev.title,
    author: author ?? prev.author,
    total: typeof total === 'number' ? total : prev.total,
    available,
  };
  await writeJSON(booksFile, books);
  res.json(books[idx]);
});

app.delete('/api/books/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const books = await readJSON(booksFile);
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const [removed] = books.splice(idx, 1);
  await writeJSON(booksFile, books);
  res.json(removed);
});

// Requests: borrow/return
// Borrow: create pending request, admin approves -> decrement available, set issuedAt, dueAt
// Return: create pending return request, admin approves -> increment available, set returnedAt

app.post('/api/requests/borrow', requireAuth, async (req, res) => {
  const { bookId, days = 14 } = req.body;
  const user = req.user.username;
  if (!bookId) return res.status(400).json({ error: 'bookId required' });
  const books = await readJSON(booksFile);
  const book = books.find(b => b.id === bookId);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  if (book.available <= 0) return res.status(400).json({ error: 'No copies available' });

  const requests = await readJSON(requestsFile);
  const hasOutstanding = requests.some(r => r.user === user && r.bookId === bookId && r.type === 'borrow' && r.status === 'approved' && !r.returnedAt);
  if (hasOutstanding) return res.status(400).json({ error: 'User already has this book issued' });

  const reqItem = {
    id: genId('req'),
    type: 'borrow',
    user,
    bookId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    days,
    issuedAt: null,
    dueAt: null,
    returnedAt: null,
  };
  requests.push(reqItem);
  await writeJSON(requestsFile, requests);
  res.json(reqItem);
});

app.post('/api/requests/return', requireAuth, async (req, res) => {
  const { bookId } = req.body;
  const user = req.user.username;
  if (!bookId) return res.status(400).json({ error: 'bookId required' });
  const requests = await readJSON(requestsFile);
  const openBorrow = requests.find(r => r.user === user && r.bookId === bookId && r.type === 'borrow' && r.status === 'approved' && !r.returnedAt);
  if (!openBorrow) return res.status(400).json({ error: 'No approved borrow found to return' });

  const reqItem = {
    id: genId('req'),
    type: 'return',
    user,
    bookId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    refBorrowId: openBorrow.id,
  };
  requests.push(reqItem);
  await writeJSON(requestsFile, requests);
  res.json(reqItem);
});

// Admin: list pending
app.get('/api/requests', requireAdmin, async (req, res) => {
  const requests = await readJSON(requestsFile);
  const books = await readJSON(booksFile);
  // join minimal info for convenience
  const data = requests.map(r => ({
    ...r,
    book: books.find(b => b.id === r.bookId) || null,
  }));
  res.json(data);
});

app.post('/api/requests/:id/approve', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const requests = await readJSON(requestsFile);
  const books = await readJSON(booksFile);
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Request not found' });
  const r = requests[idx];
  if (r.status !== 'pending') return res.status(400).json({ error: 'Not pending' });

  if (r.type === 'borrow') {
    const bookIdx = books.findIndex(b => b.id === r.bookId);
    if (bookIdx === -1) return res.status(404).json({ error: 'Book not found' });
    if (books[bookIdx].available <= 0) return res.status(400).json({ error: 'No copies available' });
    books[bookIdx].available -= 1;
    const now = new Date();
    const due = new Date(now.getTime() + (r.days || 14) * 24 * 60 * 60 * 1000);
    requests[idx] = { ...r, status: 'approved', issuedAt: now.toISOString(), dueAt: due.toISOString() };
  } else if (r.type === 'return') {
    const borrowIdx = requests.findIndex(x => x.id === r.refBorrowId);
    if (borrowIdx === -1) return res.status(400).json({ error: 'Linked borrow not found' });
    if (requests[borrowIdx].returnedAt) return res.status(400).json({ error: 'Already returned' });
    const bookIdx = books.findIndex(b => b.id === r.bookId);
    if (bookIdx === -1) return res.status(404).json({ error: 'Book not found' });
    books[bookIdx].available += 1;
    const now = new Date();
    requests[borrowIdx] = { ...requests[borrowIdx], returnedAt: now.toISOString() };
    requests[idx] = { ...r, status: 'approved' };
  }
  await writeJSON(booksFile, books);
  await writeJSON(requestsFile, requests);
  res.json(requests[idx]);
});

app.post('/api/requests/:id/reject', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const requests = await readJSON(requestsFile);
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Request not found' });
  if (requests[idx].status !== 'pending') return res.status(400).json({ error: 'Not pending' });
  requests[idx] = { ...requests[idx], status: 'rejected' };
  await writeJSON(requestsFile, requests);
  res.json(requests[idx]);
});

// History per user
app.get('/api/history/:user', async (req, res) => {
  const user = req.params.user;
  const requests = await readJSON(requestsFile);
  const books = await readJSON(booksFile);
  const history = requests
    .filter(r => r.user === user && (r.type === 'borrow' || r.type === 'return'))
    .map(r => ({
      ...r,
      book: books.find(b => b.id === r.bookId) || null,
    }));
  res.json(history);
});

// Overdue list (approved borrows not yet returned and past due)
app.get('/api/overdue', async (req, res) => {
  const now = new Date();
  const requests = await readJSON(requestsFile);
  const books = await readJSON(booksFile);
  const overdue = requests
    .filter(r => r.type === 'borrow' && r.status === 'approved' && !r.returnedAt && r.dueAt && new Date(r.dueAt) < now)
    .map(r => ({ ...r, book: books.find(b => b.id === r.bookId) || null }));
  res.json(overdue);
});

// Serve entry pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});
app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

const PORT = process.env.PORT || 3000;
await ensureDataFiles();
app.listen(PORT, () => console.log(`Library server running on http://localhost:${PORT}`));
