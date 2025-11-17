import React, { useEffect, useState } from 'react'

function headers(){
  const t = localStorage.getItem('sfm_token')
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + t }
}

export default function UserPage(){
  const [course, setCourse] = useState('')
  const [teacher, setTeacher] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [list, setList] = useState([])
  const [error, setError] = useState('')

  async function load(){
    const r = await fetch('http://localhost:5000/api/feedback/me', { headers: headers() })
    if(!r.ok){ setError(await r.text()); return }
    setList(await r.json())
  }

  async function submit(e){
    e.preventDefault()
    setError('')
    const r = await fetch('http://localhost:5000/api/feedback', { method:'POST', headers: headers(), body: JSON.stringify({ course, teacher, rating: Number(rating), comment }) })
    if(!r.ok){ setError(await r.text()); return }
    setCourse(''); setTeacher(''); setRating(5); setComment('')
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>User Dashboard</h1>
      <form onSubmit={submit}>
        <input placeholder="course" value={course} onChange={e=>setCourse(e.target.value)} />
        <input placeholder="teacher" value={teacher} onChange={e=>setTeacher(e.target.value)} />
        <input type="number" min={1} max={5} placeholder="rating 1-5" value={rating} onChange={e=>setRating(e.target.value)} />
        <input placeholder="comment (optional)" value={comment} onChange={e=>setComment(e.target.value)} />
        <button type="submit">Submit</button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
      <h2>My Feedback</h2>
      <button onClick={load}>Refresh</button>
      <div>
        {list.map(f=> (
          <div key={f._id}>
            {new Date(f.createdAt).toISOString()} | {f.course} | {f.teacher} | rating: {f.rating} | {f.comment}
          </div>
        ))}
      </div>
    </div>
  )
}
