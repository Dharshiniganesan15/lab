import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export function sign(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verify(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  const user = token ? verify(token) : null;
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  req.user = user;
  next();
}

export async function requireRole(roles) {
  return async (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    try {
      const user = await User.findById(req.user.id);
      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ error: "Insufficient permissions" });
      }
      req.user.role = user.role;
      next();
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  };
}

export function requireAuthor(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });
  if (
    req.user.role !== "author" &&
    req.user.role !== "editor" &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ error: "Author access required" });
  }
  next();
}

export function requireEditor(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });
  if (req.user.role !== "editor" && req.user.role !== "admin") {
    return res.status(403).json({ error: "Editor access required" });
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}
