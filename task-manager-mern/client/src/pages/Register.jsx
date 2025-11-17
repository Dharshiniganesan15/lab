import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { api as makeApi } from '../lib/api.js'

export default function Register() {
  const { login } = useAuth()
  const api = useMemo(() => makeApi(), [])
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const navigate = useNavigate()

  function validate(values) {
    const e = {}
    if (!values.name.trim()) e.name = 'Name is required'
    if (!values.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) e.email = 'Email is invalid'
    if (!values.password) e.password = 'Password is required'
    else if (values.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (!['leader','member'].includes(values.role)) e.role = 'Role must be leader or member'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    const eobj = validate(form)
    setErrors(eobj)
    if (Object.keys(eobj).length) return
    setSubmitting(true)
    try {
      const res = await api.register(form.name.trim(), form.email.trim(), form.password, form.role)
      login(res.token, res.user)
      navigate(res.user.role === 'leader' ? '/leader' : '/member', { replace: true })
    } catch (err) {
      const srv = err?.data
      if (srv?.errors) {
        setErrors(prev => ({ ...prev, ...srv.errors }))
      }
      if (err?.status === 409) {
        setServerError('Email already in use')
      } else if (srv?.message) {
        setServerError(srv.message)
      } else {
        setServerError('Registration failed')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '48px auto' }}>
      <h2>Register</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'grid', gap: 10 }}>
          <label>
            Name
            <input value={form.name} onChange={(e)=>setForm(v=>({...v,name:e.target.value}))} />
            {errors.name && <span style={{ color:'red', fontSize:12 }}>{errors.name}</span>}
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(e)=>setForm(v=>({...v,email:e.target.value}))} />
            {errors.email && <span style={{ color:'red', fontSize:12 }}>{errors.email}</span>}
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(e)=>setForm(v=>({...v,password:e.target.value}))} />
            {errors.password && <span style={{ color:'red', fontSize:12 }}>{errors.password}</span>}
          </label>
          <fieldset style={{ border: '1px solid #ddd', padding: 10 }}>
            <legend>Role</legend>
            <label style={{ marginRight: 12 }}>
              <input type="radio" name="role" value="member" checked={form.role==='member'} onChange={(e)=>setForm(v=>({...v,role:e.target.value}))} /> Member
            </label>
            <label>
              <input type="radio" name="role" value="leader" checked={form.role==='leader'} onChange={(e)=>setForm(v=>({...v,role:e.target.value}))} /> Team Leader
            </label>
            {errors.role && <div style={{ color:'red', fontSize:12 }}>{errors.role}</div>}
          </fieldset>
          <button type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create account'}</button>
          {serverError && <div style={{ color:'red' }}>{serverError}</div>}
        </div>
      </form>
      <div style={{ marginTop: 12 }}>
        <span>Already have an account? </span>
        <Link to="/login">Login</Link>
      </div>
    </div>
  )
}
