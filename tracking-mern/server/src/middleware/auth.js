import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function sign(payload){
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verify(token){
  try { return jwt.verify(token, JWT_SECRET); } catch { return null; }
}

export function requireAuth(req, res, next){
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  const user = token ? verify(token) : null;
  if(!user) return res.status(401).json({ error: 'Unauthorized' });
  req.user = user; next();
}

export function requireAdmin(req, res, next){
  if(!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}
