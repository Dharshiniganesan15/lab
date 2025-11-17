import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5003'
function headersJSON(){ const t=localStorage.getItem('asm_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }
function headersAuth(){ const t=localStorage.getItem('asm_token'); return { 'Authorization':'Bearer '+t } }

export default function AdminPage(){
  const [assignments, setAssignments] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [maxMarks, setMaxMarks] = useState(100)
  const [subs, setSubs] = useState([])
  const [filterAssignment, setFilterAssignment] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')

  async function loadAll(){
    setError('')
    try{
      const [ar, sr] = await Promise.all([
        fetch(API+'/api/assignments'),
        fetch(API+`/api/admin/submissions${buildQuery()}`, { headers: headersAuth() })
      ])
      if(!ar.ok) throw new Error(await ar.text())
      if(!sr.ok) throw new Error(await sr.text())
      const a = await ar.json(); setAssignments(a)
      if(!filterAssignment && a[0]) setFilterAssignment(a[0]._id)
      setSubs(await sr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  function buildQuery(){
    const q = new URLSearchParams()
    if(filterAssignment) q.set('assignmentId', filterAssignment)
    if(username) q.set('username', username)
    const s = q.toString(); return s? ('?'+s) : ''
  }

  async function createAssignment(e){
    e.preventDefault()
    const body = { title, description, dueDate: dueDate || undefined, maxMarks: Number(maxMarks) }
    const r = await fetch(API+'/api/assignments', { method:'POST', headers: headersJSON(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    setTitle(''); setDescription(''); setDueDate(''); setMaxMarks(100)
    loadAll()
  }

  async function editAssignment(a){
    const nt = prompt('Title', a.title); if(nt===null) return
    const nd = prompt('Description', a.description||'');
    const ndue = prompt('Due date (YYYY-MM-DD or empty)', a.dueDate ? a.dueDate.slice(0,10) : '')
    const nm = Number(prompt('Max marks', a.maxMarks))
    const body = { title: nt, description: nd, dueDate: ndue || undefined, maxMarks: nm }
    const r = await fetch(API+`/api/assignments/${a._id}`, { method:'PUT', headers: headersJSON(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    loadAll()
  }

  async function deleteAssignment(id){
    if(!confirm('Delete assignment?')) return
    const r = await fetch(API+`/api/assignments/${id}`, { method:'DELETE', headers: headersAuth() })
    if(!r.ok){ alert(await r.text()); return }
    loadAll()
  }

  async function refreshSubs(){
    const r = await fetch(API+`/api/admin/submissions${buildQuery()}`, { headers: headersAuth() })
    if(!r.ok){ alert(await r.text()); return }
    setSubs(await r.json())
  }

  async function grade(id){
    const g = prompt('Grade'); if(g===null) return
    const fb = prompt('Feedback', '')
    const r = await fetch(API+`/api/admin/submissions/${id}/grade`, { method:'POST', headers: headersJSON(), body: JSON.stringify({ grade: Number(g), feedback: fb||'' }) })
    if(!r.ok){ alert(await r.text()); return }
    refreshSubs()
  }

  function download(id){
    window.open(API+`/api/admin/submissions/${id}/download`, '_blank')
  }

  useEffect(()=>{ loadAll() }, [])

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <div style={{color:'red'}}>{error}</div>}

      <h2>Create Assignment</h2>
      <form onSubmit={createAssignment}>
        <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input placeholder="description" value={description} onChange={e=>setDescription(e.target.value)} />
        <input type="date" placeholder="due date" value={dueDate} onChange={e=>setDueDate(e.target.value)} />
        <input type="number" placeholder="max marks" value={maxMarks} onChange={e=>setMaxMarks(e.target.value)} />
        <button type="submit">Create</button>
      </form>

      <h2>Assignments</h2>
      <div>
        {assignments.map(a=> (
          <div key={a._id}>
            <strong>{a.title}</strong> — {a.description} — due: {a.dueDate ? a.dueDate.slice(0,10) : '-'} — max: {a.maxMarks}
            <button onClick={()=>editAssignment(a)} style={{marginLeft:8}}>Edit</button>
            <button onClick={()=>deleteAssignment(a._id)} style={{marginLeft:8}}>Delete</button>
          </div>
        ))}
      </div>

      <h2>Submissions</h2>
      <div>
        <label>Assignment</label>
        <select value={filterAssignment} onChange={e=>setFilterAssignment(e.target.value)}>
          <option value="">All</option>
          {assignments.map(a=> <option key={a._id} value={a._id}>{a.title}</option>)}
        </select>
        <label style={{marginLeft:8}}>User</label>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <button onClick={refreshSubs} style={{marginLeft:8}}>Filter</button>
      </div>

      <div>
        {subs.map(s=> (
          <div key={s._id}>
            {new Date(s.createdAt).toISOString()} — {s.username} — assignment: {s.assignmentId} — grade: {s.grade ?? 'NA'}
            <button onClick={()=>download(s._id)} style={{marginLeft:8}}>Download</button>
            <button onClick={()=>grade(s._id)} style={{marginLeft:8}}>Grade</button>
          </div>
        ))}
      </div>
    </div>
  )
}
