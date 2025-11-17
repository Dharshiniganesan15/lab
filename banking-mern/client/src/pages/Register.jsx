import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:5004'

export default function Register(){
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e){
    e.preventDefault()
    setError(''); setLoading(true)
    try{
      const r = await fetch(API+'/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password, role }) })
      if(!r.ok) throw new Error(await r.text())
      const { token, user } = await r.json()
      localStorage.setItem('bnk_token', token)
      nav(user.role==='admin' ? '/admin' : '/', { replace:true })
    }catch(e){ setError(String(e.message||e)) }
    finally{ setLoading(false) }
  }

  return (
    <div>
      <h1>Register</h1>
      <form onSubmit={onSubmit}>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <select value={role} onChange={e=>setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button disabled={loading} type="submit">{loading?'...':'Register'}</button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
    </div>
  )
}
