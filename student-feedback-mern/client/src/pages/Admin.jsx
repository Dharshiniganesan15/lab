import React, { useEffect, useState } from 'react'

function headers(){
  const t = localStorage.getItem('sfm_token')
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + t }
}

export default function AdminPage(){
  const [users, setUsers] = useState([])
  const [feedback, setFeedback] = useState([])
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  async function loadAll(){
    setError('')
    try{
      const [ur, fr, sr] = await Promise.all([
        fetch('http://localhost:5000/api/admin/users', { headers: headers() }),
        fetch('http://localhost:5000/api/admin/feedback', { headers: headers() }),
        fetch('http://localhost:5000/api/admin/stats', { headers: headers() }),
      ])
      if(!ur.ok) throw new Error(await ur.text())
      if(!fr.ok) throw new Error(await fr.text())
      if(!sr.ok) throw new Error(await sr.text())
      setUsers(await ur.json())
      setFeedback(await fr.json())
      setStats(await sr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function removeFeedback(id){
    if(!confirm('Delete feedback?')) return
    const r = await fetch(`http://localhost:5000/api/admin/feedback/${id}`, { method: 'DELETE', headers: headers() })
    if(!r.ok){ alert(await r.text()); return }
    loadAll()
  }

  useEffect(()=>{ loadAll() }, [])

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <div style={{color:'red'}}>{error}</div>}
      <h2>Users</h2>
      <div>
        {users.map(u=> (
          <div key={u.id}>{u.username} ({u.role})</div>
        ))}
      </div>
      <h2>All Feedback</h2>
      <div>
        {feedback.map(f=> (
          <div key={f._id}>
            {new Date(f.createdAt).toISOString()} | {f.username} | {f.course} | {f.teacher} | rating: {f.rating}
            <button onClick={()=>removeFeedback(f._id)} style={{marginLeft:8}}>Delete</button>
          </div>
        ))}
      </div>
      <h2>Stats</h2>
      <pre>{stats ? JSON.stringify(stats, null, 2) : '...'}</pre>
      <button onClick={loadAll}>Refresh</button>
    </div>
  )
}
