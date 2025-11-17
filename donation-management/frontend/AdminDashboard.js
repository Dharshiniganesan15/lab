import React, { useEffect, useState } from 'react';

export default function AdminDashboard({ token }) {
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    fetch('/api/donations', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setDonations);
  }, [token]);

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <h3>All Donations</h3>
      <ul>{donations.map(d => <li key={d._id}>{d.amount} - {d.message} (by {d.donor?.name})</li>)}</ul>
    </div>
  );
}
