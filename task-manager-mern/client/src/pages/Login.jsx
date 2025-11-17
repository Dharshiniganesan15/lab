import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../lib/api.js'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const errs = {}
    if (!email.trim()) errs.email = 'Email is required'
    if (!password) errs.password = 'Password is required'
    setFieldErrors(errs)
    if (Object.keys(errs).length) return
    setSubmitting(true)
    try {
      const res = await api().login(email, password)
      login(res.token, res.user)
      navigate('/')
    } catch (e) {
      setError('Invalid credentials')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '48px auto' }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gap: 8 }}>
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" />
            {fieldErrors.email && <div style={{ color:'red', fontSize:12 }}>{fieldErrors.email}</div>}
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" />
            {fieldErrors.password && <div style={{ color:'red', fontSize:12 }}>{fieldErrors.password}</div>}
          </label>
          <button type="submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Login'}</button>
        </div>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ marginTop: 12 }}>
        <span>Don&apos;t have an account? </span>
        <Link to="/register">Register</Link>
      </div>
    </div>
  )
}
