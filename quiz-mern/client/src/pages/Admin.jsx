import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5002'
function headers(){ const t=localStorage.getItem('qzm_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }

export default function AdminPage(){
  const [quizzes, setQuizzes] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState(10)
  const [questionsText, setQuestionsText] = useState('')
  // questionsText format: one question per line => text | option1;option2;option3;option4 | correctIndex | marks
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [qr, sr] = await Promise.all([
        fetch(API+'/api/quizzes'),
        fetch(API+'/api/admin/stats', { headers: headers() })
      ])
      if(!qr.ok) throw new Error(await qr.text())
      if(!sr.ok) throw new Error(await sr.text())
      setQuizzes(await qr.json())
      setStats(await sr.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  function parseQuestions(){
    return questionsText.split('\n').map(l=>l.trim()).filter(Boolean).map(row=>{
      const [text, opts, ci, m] = row.split('|').map(s=> (s??'').trim())
      const options = (opts||'').split(';').map(s=>s.trim()).filter(Boolean)
      const correctIndex = Number(ci||0)
      const marks = Number(m||1)
      return { text, options, correctIndex, marks }
    })
  }

  async function addQuiz(e){
    e.preventDefault()
    const body = { title, description, durationMinutes: Number(duration), questions: parseQuestions() }
    const r = await fetch(API+'/api/quizzes', { method:'POST', headers: headers(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    setTitle(''); setDescription(''); setDuration(10); setQuestionsText('')
    load()
  }

  async function editQuiz(q){
    const nt = prompt('Title', q.title)
    if(nt===null) return
    const nd = prompt('Description', q.description||'')
    const ndur = Number(prompt('Duration (minutes)', q.durationMinutes))
    const qlines = (q.questions||[]).map(qq=> `${qq.text} | ${qq.options.join(';')} | ${qq.correctIndex} | ${qq.marks}`).join('\n')
    const nqt = prompt('Questions (text | opt1;opt2;opt3;opt4 | correctIndex | marks)', qlines)
    const body = {
      title: nt,
      description: nd,
      durationMinutes: ndur,
      questions: (nqt||'').split('\n').map(l=>l.trim()).filter(Boolean).map(row=>{
        const [text, opts, ci, m] = row.split('|').map(s=> (s??'').trim())
        return { text, options: (opts||'').split(';').map(s=>s.trim()).filter(Boolean), correctIndex: Number(ci||0), marks: Number(m||1) }
      })
    }
    const r = await fetch(API+`/api/quizzes/${q._id}`, { method:'PUT', headers: headers(), body: JSON.stringify(body) })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  async function deleteQuiz(id){
    if(!confirm('Delete quiz?')) return
    const r = await fetch(API+`/api/quizzes/${id}`, { method:'DELETE', headers: headers() })
    if(!r.ok){ alert(await r.text()); return }
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <div style={{color:'red'}}>{error}</div>}

      <h2>Add Quiz</h2>
      <form onSubmit={addQuiz}>
        <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input placeholder="description" value={description} onChange={e=>setDescription(e.target.value)} />
        <input type="number" placeholder="duration (minutes)" value={duration} onChange={e=>setDuration(e.target.value)} />
        <textarea placeholder="one per line: text | opt1;opt2;opt3;opt4 | correctIndex | marks" value={questionsText} onChange={e=>setQuestionsText(e.target.value)} rows={6} cols={80} />
        <button type="submit">Create</button>
      </form>

      <h2>Quizzes</h2>
      <div>
        {quizzes.map(q=> (
          <div key={q._id}>
            <strong>{q.title}</strong> — {q.description} — duration: {q.durationMinutes}m — total: {q.totalMarks}
            <button onClick={()=>editQuiz(q)} style={{marginLeft:8}}>Edit</button>
            <button onClick={()=>deleteQuiz(q._id)} style={{marginLeft:8}}>Delete</button>
          </div>
        ))}
      </div>

      <h2>Analytics</h2>
      <pre>{stats ? JSON.stringify(stats, null, 2) : '...'}</pre>
      <button onClick={load}>Refresh</button>
    </div>
  )
}
