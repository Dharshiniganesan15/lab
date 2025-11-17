import React, { useEffect, useState } from 'react';

export default function AdminManagerDashboard({ token }) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({ name: '', capacity: '' });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/rooms', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setRooms);
  }, [token]);

  async function handleAddRoom(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to add room');
      const room = await res.json();
      setRooms(rooms => [...rooms, room]);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>Admin/Manager Dashboard</h2>
      <form onSubmit={handleAddRoom}>
        <input placeholder="Room Name" onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <input placeholder="Capacity" onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} />
        <button type="submit">Add Room</button>
      </form>
      {error && <div>{error}</div>}
      <h3>Rooms</h3>
      <ul>{rooms.map(room => <li key={room._id}>{room.name} (Capacity: {room.capacity})</li>)}</ul>
    </div>
  );
}
