import React, { useEffect, useState } from 'react'

const API = 'http://localhost:5002'
function headers(){ const t=localStorage.getItem('qzm_token'); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+t } }

export default function UserPage(){
  const [quizzes, setQuizzes] = useState([])
  const [active, setActive] = useState(null) // quiz object
  const [answers, setAnswers] = useState({}) // { qIndex: selectedIndex }
  const [myAttempts, setMyAttempts] = useState([])
  const [error, setError] = useState('')

  async function load(){
    setError('')
    try{
      const [qr, ar] = await Promise.all([
        fetch(API+'/api/quizzes'),
        fetch(API+'/api/attempts/me', { headers: headers() })
      ])
      if(!qr.ok) throw new Error(await qr.text())
      if(!ar.ok) throw new Error(await ar.text())
      setQuizzes(await qr.json())
      setMyAttempts(await ar.json())
    }catch(e){ setError(String(e.message||e)) }
  }

  function startAttempt(q){
    setActive(q)
    setAnswers({})
  }

  async function submitAttempt(e){
    e.preventDefault()
    const payload = {
      quizId: active._id,
      answers: Object.entries(answers).map(([idx, sel])=>({ questionIndex: Number(idx), selectedIndex: Number(sel) }))
    }
    const r = await fetch(API+'/api/attempts', { method:'POST', headers: headers(), body: JSON.stringify(payload) })
    if(!r.ok){ alert(await r.text()); return }
    setActive(null)
    load()
  }

  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h1>Quizzes</h1>
      {error && <div style={{color:'red'}}>{error}</div>}
      {!active && (
        <div>
          {quizzes.map(q=> (
            <div key={q._id}>
              <strong>{q.title}</strong> — {q.description} — duration: {q.durationMinutes}m — total marks: {q.totalMarks}
              <button style={{marginLeft:8}} onClick={()=>startAttempt(q)}>Attempt</button>
            </div>
          ))}
        </div>
      )}

      {active && (
        <div>
          <h2>{active.title}</h2>
          <form onSubmit={submitAttempt}>
            {active.questions.map((ques, qi)=> (
              <div key={qi} style={{margin:'8px 0'}}>
                <div>Q{qi+1}. {ques.text} ({ques.marks} marks)</div>
                <div>
                  {ques.options.map((opt, oi)=> (
                    <label key={oi} style={{display:'block'}}>
                      <input type="radio" name={`q_${qi}`} value={oi} checked={String(answers[qi]??'')===String(oi)} onChange={()=>setAnswers(a=>({...a, [qi]: oi}))} /> {opt}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button type="submit">Submit</button>
            <button type="button" onClick={()=>setActive(null)} style={{marginLeft:8}}>Cancel</button>
          </form>
        </div>
      )}

      <h2>My Results</h2>
      <div>
        {myAttempts.map(a=> (
          <div key={a._id}>
            {new Date(a.createdAt).toISOString()} — quiz: {a.quizId} — score: {a.score}/{a.totalMarks}
          </div>
        ))}
      </div>
    </div>
  )
}
