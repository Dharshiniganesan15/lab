const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export function api(token) {
  const base = API_URL
  const headers = (t) => ({ 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) })

  return {
    async login(email, password) {
      const r = await fetch(`${base}/auth/login`, { method: 'POST', headers: headers(), body: JSON.stringify({ email, password }) })
      if (!r.ok) {
        let data = null
        try { data = await r.json() } catch {}
        const err = new Error(data?.message || 'Login failed')
        err.data = data
        err.status = r.status
        throw err
      }
      return r.json()
    },
    async register(name, email, password, role) {
      const r = await fetch(`${base}/auth/register`, { method: 'POST', headers: headers(), body: JSON.stringify({ name, email, password, role }) })
      if (!r.ok) {
        let data = null
        try { data = await r.json() } catch {}
        const err = new Error(data?.errors?.email || data?.message || 'Register failed')
        err.data = data
        err.status = r.status
        throw err
      }
      return r.json()
    },
    async me() {
      const r = await fetch(`${base}/auth/me`, { headers: headers(token) })
      if (!r.ok) throw new Error('Unauthorized')
      return r.json()
    },
    async listTasks() {
      const r = await fetch(`${base}/tasks`, { headers: headers(token) })
      if (!r.ok) throw new Error('Failed')
      return r.json()
    },
    async createTask(payload) {
      const r = await fetch(`${base}/tasks`, { method: 'POST', headers: headers(token), body: JSON.stringify(payload) })
      if (!r.ok) throw new Error('Failed')
      return r.json()
    },
    async updateTask(id, payload) {
      const r = await fetch(`${base}/tasks/${id}`, { method: 'PUT', headers: headers(token), body: JSON.stringify(payload) })
      if (!r.ok) throw new Error('Failed')
      return r.json()
    },
    async deleteTask(id) {
      const r = await fetch(`${base}/tasks/${id}`, { method: 'DELETE', headers: headers(token) })
      if (!r.ok) throw new Error('Failed')
      return r.json()
    },
    async listUsers() {
      const r = await fetch(`${base}/users`, { headers: headers(token) })
      if (!r.ok) throw new Error('Failed')
      return r.json()
    },
    async createUser(payload) {
      const r = await fetch(`${base}/users`, { method: 'POST', headers: headers(token), body: JSON.stringify(payload) })
      if (!r.ok) throw new Error('Failed')
      return r.json()
    },
  }
}
