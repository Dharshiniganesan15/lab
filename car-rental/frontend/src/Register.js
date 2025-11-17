import React, { useState } from 'react';

export default function Register({ onAuth }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      onAuth(data);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>Register</h2>
      <input 
        placeholder="Name" 
        value={form.name} 
        onChange={e => setForm(f => ({ ...f, name: e.target.value }))} 
        style={{ width: '100%', padding: '8px', margin: '8px 0', boxSizing: 'border-box' }}
      />
      <input 
        placeholder="Email" 
        value={form.email} 
        onChange={e => setForm(f => ({ ...f, email: e.target.value }))} 
        style={{ width: '100%', padding: '8px', margin: '8px 0', boxSizing: 'border-box' }}
      />
      <input 
        type="password" 
        placeholder="Password" 
        value={form.password} 
        onChange={e => setForm(f => ({ ...f, password: e.target.value }))} 
        style={{ width: '100%', padding: '8px', margin: '8px 0', boxSizing: 'border-box' }}
      />
      <select 
        value={form.role} 
        onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
        style={{ width: '100%', padding: '8px', margin: '8px 0', boxSizing: 'border-box' }}
      >
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
      <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        Register
      </button>
      {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
    </form>
  );
}
