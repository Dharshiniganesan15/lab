const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4100/api'

export function api(token) {
  const base = API_URL
  const headers = (t) => ({ 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) })

  async function handle(r, fallback='Request failed') {
    if (!r.ok) {
      let data = null
      try { data = await r.json() } catch {}
      const err = new Error(data?.message || data?.errors?.email || fallback)
      err.data = data
      err.status = r.status
      throw err
    }
    return r.json()
  }

  return {
    async login(email, password) {
      const r = await fetch(`${base}/auth/login`, { method: 'POST', headers: headers(), body: JSON.stringify({ email, password }) })
      return handle(r, 'Login failed')
    },
    async register(name, email, password) {
      const r = await fetch(`${base}/auth/register`, { method: 'POST', headers: headers(), body: JSON.stringify({ name, email, password }) })
      return handle(r, 'Register failed')
    },
    async me() {
      const r = await fetch(`${base}/auth/me`, { headers: headers(token) })
      return handle(r)
    },
    async listUsers() {
      const r = await fetch(`${base}/users`, { headers: headers(token) })
      return handle(r)
    },
    async listPlans() {
      const r = await fetch(`${base}/plans`, { headers: headers(token) })
      return handle(r)
    },
    async createCheckIn(payload={}) {
      const r = await fetch(`${base}/checkins`, { method: 'POST', headers: headers(token), body: JSON.stringify(payload) })
      return handle(r, 'Check-in failed')
    },
    async listCheckIns(query='') {
      const r = await fetch(`${base}/checkins${query}`, { headers: headers(token) })
      return handle(r)
    },
    async createMembership(payload) {
      const r = await fetch(`${base}/memberships`, { method: 'POST', headers: headers(token), body: JSON.stringify(payload) })
      return handle(r, 'Create membership failed')
    },
  }
}
