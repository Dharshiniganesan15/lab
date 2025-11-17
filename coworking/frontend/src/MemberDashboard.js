import React, { useEffect, useState } from 'react';

export default function MemberDashboard({ token }) {
  const [rooms, setRooms] = useState([]);
  const [seats, setSeats] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/rooms', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setRooms);
  }, [token]);

  async function loadSeats(roomId) {
    setSelectedRoom(roomId);
    const res = await fetch(`/api/seats/room/${roomId}`, { headers: { Authorization: `Bearer ${token}` } });
    setSeats(await res.json());
  }

  async function reserveSeat(seatId) {
    setError(null);
    try {
      const res = await fetch(`/api/seats/reserve/${seatId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Reservation failed');
      loadSeats(selectedRoom);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>Member Dashboard</h2>
      <div>
        <h3>Rooms</h3>
        <ul>
          {rooms.map(room => (
            <li key={room._id}>
              {room.name} <button onClick={() => loadSeats(room._id)}>View Seats</button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3>Seats in Selected Room</h3>
        <ul>
          {seats.map(seat => (
            <li key={seat._id}>
              Seat {seat.number} - {seat.occupied ? `Occupied by ${seat.occupant?.name || 'Unknown'}` : 'Available'}
              {!seat.occupied && <button onClick={() => reserveSeat(seat._id)}>Reserve</button>}
            </li>
          ))}
        </ul>
      </div>
      {error && <div>{error}</div>}
    </div>
  );
}
