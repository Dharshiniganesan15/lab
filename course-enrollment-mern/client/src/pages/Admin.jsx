import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5001'
function headers(){ const t=localStorage.getItem('cem_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }
function el(tag, props){ return React.createElement(tag, props) }

export default function AdminPage(){
  const [courses, setCourses] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [syllabus, setSyllabus] = useState('') // comma-separated
  const [batches, setBatches] = useState('') // comma-separated names
  const [pending, setPending] = useState([])
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [cr, pr] = await Promise.all([
        fetch(API+'/api/courses'),
        fetch(API+'/api/admin/enrollments?status=pending', { headers: headers() })
      ])
      if(!cr.ok) throw new Error(await cr.text())
      if(!pr.ok) throw new Error(await pr.text())
      setCourses(await cr.json())
      setPending(await pr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  async function addCourse(e){
    e.preventDefault()
    const body = {
      title,
      description,
      syllabus: syllabus.split(',').map(s=>s.trim()).filter(Boolean),
      batches: batches.split(',').map(n=> n.trim()).filter(Boolean).map(name=>({ name }))
    }
    const r = await fetch(API+'/api/courses', { method:'POST', headers: headers(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    setTitle(''); setDescription(''); setSyllabus(''); setBatches('')
    load()
  }

  async function editCourse(c){
    const nt = prompt('Title', c.title)
    if(nt===null) return
    const nd = prompt('Description', c.description||'')
    const ns = prompt('Syllabus (comma-separated)', (c.syllabus||[]).join(', '))
    const nb = prompt('Batches (comma-separated names)', (c.batches||[]).map(b=>b.name).join(', '))
    const body = {
      title: nt,
      description: nd,
      syllabus: (ns||'').split(',').map(s=>s.trim()).filter(Boolean),
      batches: (nb||'').split(',').map(n=>n.trim()).filter(Boolean).map(name=>({ name }))
    }
    const r = await fetch(API+`/api/courses/${c._id}`, { method:'PUT', headers: headers(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  async function deleteCourse(id){
    if(!confirm('Delete course?')) return
    const r = await fetch(API+`/api/courses/${id}`, { method:'DELETE', headers: headers() })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  async function approve(id){
    const r = await fetch(API+`/api/admin/enrollments/${id}/approve`, { method:'POST', headers: headers() })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }
  async function reject(id){
    const r = await fetch(API+`/api/admin/enrollments/${id}/reject`, { method:'POST', headers: headers() })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <div style={{color:'red'}}>{error}</div>}

      <h2>Add Course</h2>
      <form onSubmit={addCourse}>
        <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input placeholder="description" value={description} onChange={e=>setDescription(e.target.value)} />
        <input placeholder="syllabus (comma-separated)" value={syllabus} onChange={e=>setSyllabus(e.target.value)} />
        <input placeholder="batches (comma-separated names)" value={batches} onChange={e=>setBatches(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <h2>Courses</h2>
      <div>
        {courses.map(c=> (
          <div key={c._id}>
            <strong>{c.title}</strong> — {c.description}
            {c.syllabus?.length>0 && <div>Syllabus: {c.syllabus.join(', ')}</div>}
            {c.batches?.length>0 && <div>Batches: {c.batches.map(b=>b.name).join(', ')}</div>}
            <button onClick={()=>editCourse(c)} style={{marginLeft:8}}>Edit</button>
            <button onClick={()=>deleteCourse(c._id)} style={{marginLeft:8}}>Delete</button>
          </div>
        ))}
      </div>

      <h2>Pending Enrollments</h2>
      <div>
        {pending.map(e=> (
          <div key={e._id}>
            {e.username} → {e.courseId} — {new Date(e.createdAt).toISOString()}
            <button onClick={()=>approve(e._id)} style={{marginLeft:8}}>Approve</button>
            <button onClick={()=>reject(e._id)} style={{marginLeft:8}}>Reject</button>
          </div>
        ))}
      </div>

    </div>
  )
}
