import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../lib/api.js";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("fd_token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("fd_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) api.setToken(token);
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem("fd_token", res.token);
    localStorage.setItem("fd_user", JSON.stringify(res.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("fd_token");
    localStorage.removeItem("fd_user");
  };

  const value = useMemo(() => ({ user, token, login, logout }), [user, token]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}
