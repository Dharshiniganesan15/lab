import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../lib/api.js'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Email and password are required')
      return
    }
    setSubmitting(true)
    try {
      const res = await api().login(email, password)
      login(res.token, res.user)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 380, margin: '48px auto' }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gap: 8 }}>
          <label>Email<input value={email} onChange={(e)=>setEmail(e.target.value)} /></label>
          <label>Password<input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} /></label>
          <button type="submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Login'}</button>
          {error && <div style={{ color:'red' }}>{error}</div>}
        </div>
      </form>
      <div style={{ marginTop: 12 }}>
        <span>Don&apos;t have an account? </span>
        <Link to="/register">Register</Link>
      </div>
    </div>
  )
}
