import React, { useEffect, useState } from 'react';

export default function AdminDashboard({ token }) {
  const [cars, setCars] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [form, setForm] = useState({ make: '', model: '', year: '', registrationNumber: '', pricePerDay: '' });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/cars', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setCars);
    fetch('/api/rentals', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setRentals);
  }, [token]);

  async function handleAddCar(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to add car');
      const car = await res.json();
      setCars(cars => [...cars, car]);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <form onSubmit={handleAddCar}>
        <input placeholder="Make" onChange={e => setForm(f => ({ ...f, make: e.target.value }))} />
        <input placeholder="Model" onChange={e => setForm(f => ({ ...f, model: e.target.value }))} />
        <input placeholder="Year" onChange={e => setForm(f => ({ ...f, year: e.target.value }))} />
        <input placeholder="Registration" onChange={e => setForm(f => ({ ...f, registrationNumber: e.target.value }))} />
        <input placeholder="Price/Day" onChange={e => setForm(f => ({ ...f, pricePerDay: e.target.value }))} />
        <button type="submit">Add Car</button>
      </form>
      {error && <div>{error}</div>}
      <h3>Cars</h3>
      <ul>{cars.map(car => <li key={car._id}>{car.make} {car.model} {car.year} - {car.registrationNumber}</li>)}</ul>
      <h3>All Rentals</h3>
      <ul>{rentals.map(r => <li key={r._id}>{r.car?.make} {r.car?.model} ({r.user?.email}): {r.startDate} to {r.endDate}</li>)}</ul>
    </div>
  );
}
