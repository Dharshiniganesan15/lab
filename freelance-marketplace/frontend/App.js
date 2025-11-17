import React, { useState } from 'react';
import Register from './Register';
import Login from './Login';
import AdminDashboard from './AdminDashboard';
import UserDashboard from './UserDashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [mode, setMode] = useState('login');

  function handleAuth(data) {
    setUser(data.user);
    setToken(data.token);
  }

  if (!user) {
    return (
      <div>
        <button onClick={() => setMode('login')}>Login</button>
        <button onClick={() => setMode('register')}>Register</button>
        {mode === 'login' ? <Login onAuth={handleAuth} /> : <Register onAuth={handleAuth} />}
      </div>
    );
  }

  if (user.role === 'admin') {
    return <AdminDashboard token={token} />;
  }
  return <UserDashboard token={token} />;
}
