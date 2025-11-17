import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5001'
function headers(){ const t=localStorage.getItem('cem_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }

export default function UserPage(){
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [cr, er] = await Promise.all([
        fetch(API+'/api/courses'),
        fetch(API+'/api/enroll/me', { headers: headers() })
      ])
      if(!cr.ok) throw new Error(await cr.text())
      if(!er.ok) throw new Error(await er.text())
      setCourses(await cr.json())
      setEnrollments(await er.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function enroll(courseId){
    const r = await fetch(API+'/api/enroll', { method:'POST', headers: headers(), body: JSON.stringify({ courseId }) })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  useEffect(()=>{ load() }, [])

  const byId = Object.fromEntries(enrollments.map(e=>[e.courseId, e]))

  return (
    <div>
      <h1>Courses</h1>
      {error && <div style={{color:'red'}}>{error}</div>}
      <div>
        {courses.map(c=>{
          const e = byId[c._id]
          return (
            <div key={c._id}>
              <strong>{c.title}</strong>
              <div>{c.description}</div>
              {c.syllabus?.length>0 && <div>Syllabus: {c.syllabus.join(', ')}</div>}
              {c.batches?.length>0 && <div>Batches: {c.batches.map(b=>b.name).join(', ')}</div>}
              {e ? (
                <div>Enrollment status: {e.status}</div>
              ) : (
                <button onClick={()=>enroll(c._id)}>Enroll</button>
              )}
            </div>
          )
        })}
      </div>
      <h2>My Enrollments</h2>
      <div>
        {enrollments.map(e=> (
          <div key={e._id}>{e.courseId} — {e.status} — {new Date(e.createdAt).toISOString()}</div>
        ))}
      </div>
    </div>
  )
}
