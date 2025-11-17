import React, { useEffect, useState } from 'react';

export default function UserDashboard({ token }) {
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState({ amount: '', message: '' });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/donations', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setDonations);
  }, [token]);

  async function handleDonate(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Donation failed');
      setDonations(d => [...d, await res.json()]);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>User Dashboard</h2>
      <form onSubmit={handleDonate}>
        <input placeholder="Amount" onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
        <input placeholder="Message" onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
        <button type="submit">Donate</button>
      </form>
      {error && <div>{error}</div>}
      <h3>My Donations</h3>
      <ul>{donations.filter(d => d.donor?._id === undefined || d.donor?._id === undefined || d.donor?._id === undefined).map(d => <li key={d._id}>{d.amount} - {d.message}</li>)}</ul>
    </div>
  );
}
