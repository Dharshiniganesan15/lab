import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { api as makeApi } from '../lib/api.js'

export default function Leader() {
  const { token } = useAuth()
  const api = useMemo(() => makeApi(token), [token])
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' })

  async function load() {
    try {
      setLoading(true)
      const [u, t] = await Promise.all([api.listUsers(), api.listTasks()])
      setUsers(u)
      setTasks(t)
    } catch (e) {
      setErr('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function submitTask(e) {
    e.preventDefault()
    setErr('')
    try {
      const payload = { ...taskForm }
      if (!payload.assignedTo) throw new Error('assignedTo required')
      await api.createTask(payload)
      setTaskForm({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' })
      await load()
    } catch (e) {
      setErr('Create task failed')
    }
  }

  async function removeTask(id) {
    try {
      await api.deleteTask(id)
      await load()
    } catch (e) {
      setErr('Delete failed')
    }
  }

  if (loading) return <p>Loading...</p>

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <h2>Leader Dashboard</h2>
      {err && <p style={{ color: 'red' }}>{err}</p>}

      <section style={{ display: 'grid', gap: 8 }}>
        <h3>Create Task</h3>
        <form onSubmit={submitTask} style={{ display: 'grid', gap: 8, maxWidth: 640 }}>
          <label>Title<input value={taskForm.title} onChange={(e)=>setTaskForm(v=>({...v,title:e.target.value}))} required/></label>
          <label>Description<textarea value={taskForm.description} onChange={(e)=>setTaskForm(v=>({...v,description:e.target.value}))} /></label>
          <label>Assign to
            <select value={taskForm.assignedTo} onChange={(e)=>setTaskForm(v=>({...v,assignedTo:e.target.value}))} required>
              <option value="" disabled>Select user</option>
              {users.map(u=> (
                <option key={u._id || u.id} value={u._id || u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </label>
          <label>Priority
            <select value={taskForm.priority} onChange={(e)=>setTaskForm(v=>({...v,priority:e.target.value}))}>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </label>
          <label>Due date<input type="date" value={taskForm.dueDate} onChange={(e)=>setTaskForm(v=>({...v,dueDate:e.target.value}))} /></label>
          <button type="submit">Create Task</button>
        </form>
      </section>

      <section>
        <h3>All Tasks</h3>
        <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Assignee</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Due</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t._id}>
                <td>{t.title}</td>
                <td>{t.assignedTo?.name} ({t.assignedTo?.email})</td>
                <td>{t.status}</td>
                <td>{t.priority}</td>
                <td>{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</td>
                <td>
                  <button onClick={()=>removeTask(t._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
