import React, { useEffect, useState } from 'react';

export default function UserDashboard({ token }) {
  const [cars, setCars] = useState([]);
  const [myRentals, setMyRentals] = useState([]);
  const [form, setForm] = useState({ car: '', startDate: '', endDate: '' });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/cars', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setCars);
    fetch('/api/rentals/my', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setMyRentals);
  }, [token]);

  async function handleBook(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/rentals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Booking failed');
      const rental = await res.json();
      setMyRentals(r => [...r, rental]);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>User Dashboard</h2>
      <form onSubmit={handleBook}>
        <select onChange={e => setForm(f => ({ ...f, car: e.target.value }))}>
          <option value="">Select Car</option>
          {cars.filter(car => car.available).map(car => <option key={car._id} value={car._id}>{car.make} {car.model}</option>)}
        </select>
        <input type="date" onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
        <input type="date" onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
        <button type="submit">Book</button>
      </form>
      {error && <div>{error}</div>}
      <h3>My Rentals</h3>
      <ul>{myRentals.map(r => <li key={r._id}>{r.car?.make} {r.car?.model}: {r.startDate} to {r.endDate}</li>)}</ul>
    </div>
  );
}
