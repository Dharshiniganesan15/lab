import React from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Login from './pages/Login.jsx'
import Leader from './pages/Leader.jsx'
import Member from './pages/Member.jsx'
import Register from './pages/Register.jsx'

function Nav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <nav style={{ display: 'flex', gap: 12, padding: 12, borderBottom: '1px solid #ddd' }}>
      <Link to="/">Home</Link>
      {user?.role === 'leader' && <Link to="/leader">Leader</Link>}
      {user && <Link to="/member">My Tasks</Link>}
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
  return <Navigate to={user.role === 'leader' ? '/leader' : '/member'} replace />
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
          <Route
            path="/leader"
            element={
              <ProtectedRoute role="leader">
                <Leader />
              </ProtectedRoute>
            }
          />
          <Route
            path="/member"
            element={
              <ProtectedRoute>
                <Member />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  )
}
