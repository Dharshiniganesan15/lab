import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { api as makeApi } from '../lib/api.js'

export default function Trainer() {
  const { token } = useAuth()
  const api = useMemo(() => makeApi(token), [token])
  const [plans, setPlans] = useState([])
  const [form, setForm] = useState({ title: '', days: [] })
  const [err, setErr] = useState('')

  async function load() {
    try { setPlans(await api.listPlans()) } catch { setErr('Load failed') }
  }
  useEffect(()=>{ load() },[])

  async function addPlan(e){
    e.preventDefault()
    setErr('')
    try {
      await fetch(import.meta.env.VITE_API_URL + '/plans', { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` }, body: JSON.stringify({ title: form.title, days: [] }) })
      setForm({ title:'', days:[] })
      await load()
    } catch { setErr('Create failed') }
  }

  return (
    <div style={{ display:'grid', gap:16 }}>
      <h2>Trainer Dashboard</h2>
      {err && <div style={{ color:'red' }}>{err}</div>}
      <form onSubmit={addPlan} style={{ display:'grid', gap:8, maxWidth:480 }}>
        <label>Title<input value={form.title} onChange={(e)=>setForm(v=>({...v,title:e.target.value}))} required/></label>
        <button type="submit">Create Plan</button>
      </form>
      <ul>
        {plans.map(p=> (<li key={p._id}>{p.title}</li>))}
      </ul>
    </div>
  )
}
