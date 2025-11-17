import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5005'
function headersJSON(){ const t=localStorage.getItem('trk_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }
function headersAuth(){ const t=localStorage.getItem('trk_token'); return { 'Authorization':'Bearer '+t } }

export default function AdminPage(){
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [milestonesText, setMilestonesText] = useState('') // one per line: name|YYYY-MM-DD|status|percent|notes
  const [assignProjectId, setAssignProjectId] = useState('')
  const [selectedUserIds, setSelectedUserIds] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [error, setError] = useState('')

  async function loadAll(){
    setError('')
    try{
      const [ur, pr, ar] = await Promise.all([
        fetch(API+'/api/admin/users', { headers: headersAuth() }),
        fetch(API+'/api/admin/projects', { headers: headersAuth() }),
        fetch(API+'/api/admin/analytics', { headers: headersAuth() })
      ])
      if(!ur.ok) throw new Error(await ur.text())
      if(!pr.ok) throw new Error(await pr.text())
      if(!ar.ok) throw new Error(await ar.text())
      const us = await ur.json(); setUsers(us)
      const ps = await pr.json(); setProjects(ps); if(ps[0]) setAssignProjectId(ps[0]._id)
      setAnalytics(await ar.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  function parseMilestones(){
    return milestonesText.split('\n').map(l=>l.trim()).filter(Boolean).map(row=>{
      const [name, date, status, percent, notes] = row.split('|').map(s=> (s??'').trim())
      return { name, targetDate: date || undefined, status: status||'pending', percent: Number(percent||0), notes: notes||'' }
    })
  }

  async function createProject(e){
    e.preventDefault()
    const body = { title, description, milestones: parseMilestones() }
    const r = await fetch(API+'/api/admin/projects', { method:'POST', headers: headersJSON(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    setTitle(''); setDescription(''); setMilestonesText('')
    loadAll()
  }

  async function editProject(p){
    const nt = prompt('Title', p.title); if(nt===null) return
    const nd = prompt('Description', p.description||'')
    const mtxt = (p.milestones||[]).map(m=> `${m.name}|${m.targetDate? String(m.targetDate).slice(0,10): ''}|${m.status}|${m.percent}|${m.notes||''}`).join('\n')
    const nm = prompt('Milestones (name|YYYY-MM-DD|status|percent|notes per line)', mtxt)
    const body = { title: nt, description: nd, milestones: (nm||'').split('\n').map(l=>l.trim()).filter(Boolean).map(row=>{ const [name, date, status, percent, notes] = row.split('|').map(s=> (s??'').trim()); return { name, targetDate: date||undefined, status: status||'pending', percent: Number(percent||0), notes: notes||'' } }) }
    const r = await fetch(API+`/api/admin/projects/${p._id}`, { method:'PUT', headers: headersJSON(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    loadAll()
  }

  async function deleteProject(id){
    if(!confirm('Delete project?')) return
    const r = await fetch(API+`/api/admin/projects/${id}`, { method:'DELETE', headers: headersAuth() })
    if(!r.ok){ alert(await r.text()); return }
    loadAll()
  }

  function toggleUser(id){
    setSelectedUserIds(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id])
  }

  async function assignUsers(){
    if(!assignProjectId) return alert('Select a project')
    const r = await fetch(API+`/api/admin/projects/${assignProjectId}/assign`, { method:'POST', headers: headersJSON(), body: JSON.stringify({ userIds: selectedUserIds }) })
    if(!r.ok){ alert(await r.text()); return }
    setSelectedUserIds([])
    loadAll()
  }

  useEffect(()=>{ loadAll() }, [])

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <div style={{color:'red'}}>{error}</div>}

      <h2>Create Project</h2>
      <form onSubmit={createProject}>
        <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input placeholder="description" value={description} onChange={e=>setDescription(e.target.value)} />
        <textarea placeholder="Milestones (one per line: name|YYYY-MM-DD|status|percent|notes)" value={milestonesText} onChange={e=>setMilestonesText(e.target.value)} rows={5} cols={80} />
        <button type="submit">Create</button>
      </form>

      <h2>Projects</h2>
      <div>
        {projects.map(p=> (
          <div key={p._id}>
            <strong>{p.title}</strong> — {p.description}
            <button onClick={()=>editProject(p)} style={{marginLeft:8}}>Edit</button>
            <button onClick={()=>deleteProject(p._id)} style={{marginLeft:8}}>Delete</button>
            <div>Assigned: {(p.assignedUsers||[]).length} users</div>
          </div>
        ))}
      </div>

      <h2>Assign Users</h2>
      <div>
        <label>Project: </label>
        <select value={assignProjectId} onChange={e=>setAssignProjectId(e.target.value)}>
          {projects.map(p=> <option key={p._id} value={p._id}>{p.title}</option>)}
        </select>
      </div>
      <div>
        {users.map(u=> (
          <label key={u.id} style={{display:'block'}}>
            <input type="checkbox" checked={selectedUserIds.includes(u.id)} onChange={()=>toggleUser(u.id)} /> {u.username} ({u.role})
          </label>
        ))}
      </div>
      <button onClick={assignUsers}>Assign Selected</button>

      <h2>Analytics</h2>
      <pre>{analytics ? JSON.stringify(analytics, null, 2) : '...'}</pre>
    </div>
  )
}
