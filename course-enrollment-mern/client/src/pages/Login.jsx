import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e){
    e.preventDefault()
    setError(''); setLoading(true)
    try{
      const r = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      if(!r.ok){ throw new Error(await r.text()) }
      const { token, user } = await r.json()
      localStorage.setItem('cem_token', token)
      nav(user.role === 'admin' ? '/admin' : '/', { replace: true })
    }catch(err){ setError(String(err.message||err)) }
    finally{ setLoading(false) }
  }

  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={onSubmit}>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button disabled={loading} type="submit">{loading?'...':'Login'}</button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
    </div>
  )
}
