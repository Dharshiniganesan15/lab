import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5004'
function headersJSON(){ const t=localStorage.getItem('bnk_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }
function headersAuth(){ const t=localStorage.getItem('bnk_token'); return { 'Authorization':'Bearer '+t } }

export default function AdminPage(){
  const [users, setUsers] = useState([])
  const [txns, setTxns] = useState([])
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [ur, tr] = await Promise.all([
        fetch(API+'/api/admin/users', { headers: headersAuth() }),
        fetch(API+`/api/admin/transactions${status?`?status=${encodeURIComponent(status)}`:''}`, { headers: headersAuth() })
      ])
      if(!ur.ok) throw new Error(await ur.text())
      if(!tr.ok) throw new Error(await tr.text())
      setUsers(await ur.json())
      setTxns(await tr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function approve(id){
    const r = await fetch(API+`/api/admin/transactions/${id}/approve`, { method:'POST', headers: headersJSON() })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }
  async function flag(id){
    const r = await fetch(API+`/api/admin/transactions/${id}/flag`, { method:'POST', headers: headersJSON() })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <div style={{color:'red'}}>{error}</div>}

      <h2>Users</h2>
      <div>
        {users.map(u=> (
          <div key={u.id}>{u.username} ({u.role}) — balance: {u.balance}</div>
        ))}
      </div>

      <h2>All Transactions</h2>
      <div>
        <label>Status filter: </label>
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All</option>
          <option value="approved">approved</option>
          <option value="pending">pending</option>
          <option value="flagged">flagged</option>
        </select>
        <button onClick={load} style={{marginLeft:8}}>Refresh</button>
      </div>
      <div>
        {txns.map(t=> (
          <div key={t._id}>
            {new Date(t.createdAt).toISOString()} — user:{t.userId} — {t.type} — {t.amount} — {t.status}
            <button onClick={()=>approve(t._id)} style={{marginLeft:8}}>Approve</button>
            <button onClick={()=>flag(t._id)} style={{marginLeft:8}}>Flag</button>
          </div>
        ))}
      </div>
    </div>
  )
}
