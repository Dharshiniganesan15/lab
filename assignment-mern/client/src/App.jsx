import React from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import UserPage from './pages/User.jsx'
import AdminPage from './pages/Admin.jsx'

function useAuth(){
  const token = localStorage.getItem('asm_token')
  if(!token) return { token:null, user:null }
  try{
    const payload = JSON.parse(atob(token.split('.')[1]))
    return { token, user: payload }
  }catch{ return { token:null, user:null } }
}

function RequireAuth({ children }){
  const { token } = useAuth()
  if(!token) return <Navigate to="/login" replace />
  return children
}

function RequireAdmin({ children }){
  const { token, user } = useAuth()
  if(!token) return <Navigate to="/login" replace />
  if(user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App(){
  const nav = useNavigate()
  const { user } = useAuth()
  function logout(){ localStorage.removeItem('asm_token'); nav('/login', { replace:true }) }
  return (
    <div>
      <nav>
        <Link to="/">Home</Link> | <Link to="/login">Login</Link> | <Link to="/register">Register</Link> | <Link to="/admin">Admin</Link>
        {user && <span style={{marginLeft:8}}>Logged in as: {user.username} ({user.role}) <button onClick={logout}>Logout</button></span>}
      </nav>
      <Routes>
        <Route path="/" element={<RequireAuth><UserPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  )
}
