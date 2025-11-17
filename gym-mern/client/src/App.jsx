import React from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Admin from './pages/Admin.jsx'
import Trainer from './pages/Trainer.jsx'
import Receptionist from './pages/Receptionist.jsx'
import Member from './pages/Member.jsx'

function Nav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <nav style={{ display: 'flex', gap: 12, padding: 12, borderBottom: '1px solid #ddd' }}>
      <Link to="/">Home</Link>
      {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
      {user?.role === 'trainer' && <Link to="/trainer">Trainer</Link>}
      {user?.role === 'receptionist' && <Link to="/reception">Reception</Link>}
      {user && <Link to="/member">Member</Link>}
      <div style={{ marginLeft: 'auto' }}>
        {!user ? (
          <>
            <Link to="/login">Login</Link>
            <span> | </span>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <button onClick={() => { logout(); navigate('/login') }}>Logout</button>
        )}
      </div>
    </nav>
  )
}

function Home() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  const map = { admin: '/admin', trainer: '/trainer', receptionist: '/reception', member: '/member' }
  return <Navigate to={map[user.role] || '/member'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <Nav />
      <div style={{ padding: 16 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><Admin /></ProtectedRoute>} />
          <Route path="/trainer" element={<ProtectedRoute role="trainer"><Trainer /></ProtectedRoute>} />
          <Route path="/reception" element={<ProtectedRoute role="receptionist"><Receptionist /></ProtectedRoute>} />
          <Route path="/member" element={<ProtectedRoute><Member /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  )
}
