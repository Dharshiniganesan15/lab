import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { api as makeApi } from '../lib/api.js'

export default function Member() {
  const { token, user } = useAuth()
  const api = useMemo(() => makeApi(token), [token])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  async function load() {
    try {
      setLoading(true)
      const t = await api.listTasks()
      setTasks(t)
    } catch (e) {
      setErr('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function changeStatus(id, status) {
    try {
      await api.updateTask(id, { status })
      await load()
    } catch (e) {
      setErr('Update failed')
    }
  }

  if (loading) return <p>Loading...</p>

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h2>My Tasks — {user?.name}</h2>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      {tasks.length === 0 ? (
        <p>No tasks assigned yet.</p>
      ) : (
        <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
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
                <td>{t.description}</td>
                <td>{t.status}</td>
                <td>{t.priority}</td>
                <td>{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</td>
                <td>
                  <select value={t.status} onChange={(e)=>changeStatus(t._id, e.target.value)}>
                    <option value="todo">todo</option>
                    <option value="in_progress">in_progress</option>
                    <option value="done">done</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
