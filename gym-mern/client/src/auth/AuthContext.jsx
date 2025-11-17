import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthCtx = createContext()

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('gym_token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('gym_user')
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    if (token) localStorage.setItem('gym_token', token)
    else localStorage.removeItem('gym_token')
  }, [token])

  useEffect(() => {
    if (user) localStorage.setItem('gym_user', JSON.stringify(user))
    else localStorage.removeItem('gym_user')
  }, [user])

  const login = (t, u) => { setToken(t); setUser(u) }
  const logout = () => { setToken(null); setUser(null) }

  const value = useMemo(() => ({ token, user, login, logout }), [token, user])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() { return useContext(AuthCtx) }
