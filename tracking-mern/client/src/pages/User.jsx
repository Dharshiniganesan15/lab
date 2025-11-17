import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5005'
function headersJSON(){ const t=localStorage.getItem('trk_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }
function headersAuth(){ const t=localStorage.getItem('trk_token'); return { 'Authorization':'Bearer '+t } }

export default function UserPage(){
  const [projects, setProjects] = useState([])
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const r = await fetch(API+'/api/user/projects', { headers: headersAuth() })
      if(!r.ok) throw new Error(await r.text())
      setProjects(await r.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function updateMilestone(projectId, index){
    const status = prompt('Status (pending|in_progress|done)', 'in_progress')
    if(status===null) return
    const percent = Number(prompt('Percent (0-100)', '50'))
    const notes = prompt('Notes', '')
    const r = await fetch(API+`/api/user/projects/${projectId}/milestones`, {
      method:'PATCH', headers: headersJSON(), body: JSON.stringify({ index: Number(index), status, percent, notes })
    })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>My Assigned Projects</h1>
      {error && <div style={{color:'red'}}>{error}</div>}
      <div>
        {projects.map(p=> (
          <div key={p._id}>
            <strong>{p.title}</strong> — {p.description}
            <div>
              {(p.milestones||[]).map((m, i)=> (
                <div key={i}>
                  [{i+1}] {m.name} — target: {m.targetDate? String(m.targetDate).slice(0,10): '-'} — status: {m.status} — {m.percent}% — {m.notes||''}
                  <button onClick={()=>updateMilestone(p._id, i)} style={{marginLeft:8}}>Update</button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
