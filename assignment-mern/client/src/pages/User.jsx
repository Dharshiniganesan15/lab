import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5003'
function headers(){ const t=localStorage.getItem('asm_token'); return { 'Authorization':'Bearer '+t } }

export default function UserPage(){
  const [assignments, setAssignments] = useState([])
  const [assignmentId, setAssignmentId] = useState('')
  const [file, setFile] = useState(null)
  const [subs, setSubs] = useState([])
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [ar, sr] = await Promise.all([
        fetch(API+'/api/assignments'),
        fetch(API+'/api/submissions/me', { headers: headers() })
      ])
      if(!ar.ok) throw new Error(await ar.text())
      if(!sr.ok) throw new Error(await sr.text())
      const a = await ar.json()
      setAssignments(a)
      setAssignmentId(a[0]?._id || '')
      setSubs(await sr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function upload(e){
    e.preventDefault()
    if(!assignmentId || !file) return alert('choose assignment and file')
    const fd = new FormData()
    fd.append('assignmentId', assignmentId)
    fd.append('file', file)
    const r = await fetch(API+'/api/submissions/upload', { method:'POST', headers: headers(), body: fd })
    if(!r.ok){ alert(await r.text()); return }
    setFile(null)
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>Assignments</h1>
      {error && <div style={{color:'red'}}>{error}</div>}

      <form onSubmit={upload}>
        <select value={assignmentId} onChange={e=>setAssignmentId(e.target.value)}>
          {assignments.map(a=> <option key={a._id} value={a._id}>{a.title}</option>)}
        </select>
        <input type="file" onChange={e=>setFile(e.target.files?.[0] || null)} />
        <button type="submit">Upload</button>
      </form>

      <h2>My Submissions</h2>
      <div>
        {subs.map(s=> (
          <div key={s._id}>
            {new Date(s.createdAt).toISOString()} — assignment: {s.assignmentId} — grade: {s.grade ?? 'NA'} — feedback: {s.feedback || '-'} — file: {s.originalName}
          </div>
        ))}
      </div>
    </div>
  )
}
