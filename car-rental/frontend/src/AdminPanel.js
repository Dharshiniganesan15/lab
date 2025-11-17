import React, { useState, useEffect } from 'react';

export default function AdminPanel({ user, onLogout }) {
  const [cars, setCars] = useState([]);
  const [showAddCar, setShowAddCar] = useState(false);
  const [newCar, setNewCar] = useState({ make: '', model: '', year: '', price: '' });

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await fetch('/api/cars');
      const data = await response.json();
      setCars(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching cars:', error);
      setCars([]);
    }
  };

  const handleAddCar = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newCar,
          year: parseInt(newCar.year),
          price: parseFloat(newCar.price)
        }),
      });
      if (response.ok) {
        setNewCar({ make: '', model: '', year: '', price: '' });
        setShowAddCar(false);
        fetchCars();
      }
    } catch (error) {
      console.error('Error adding car:', error);
    }
  };

  const seedCars = async () => {
    try {
      const response = await fetch('/api/seed', { method: 'POST' });
      const data = await response.json();
      alert(data.message);
      fetchCars();
    } catch (error) {
      console.error('Error seeding cars:', error);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc', marginBottom: '20px' }}>
        <h1>Admin Panel - Car Rental Service</h1>
        <div>
          <span>Welcome, {user.name} (Admin)</span>
          <button onClick={onLogout} style={{ marginLeft: '1rem' }}>Logout</button>
        </div>
      </nav>

      <div style={{ marginBottom: '20px' }}>
        <h2>Car Management</h2>
        <button onClick={() => setShowAddCar(!showAddCar)} style={{ marginRight: '10px', padding: '8px 16px' }}>
          {showAddCar ? 'Cancel' : 'Add New Car'}
        </button>
        <button onClick={seedCars} style={{ padding: '8px 16px' }}>Seed Sample Cars</button>
      </div>

      {showAddCar && (
        <form onSubmit={handleAddCar} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '4px' }}>
          <h3>Add New Car</h3>
          <input
            placeholder="Make"
            value={newCar.make}
            onChange={e => setNewCar({ ...newCar, make: e.target.value })}
            style={{ margin: '5px', padding: '8px' }}
            required
          />
          <input
            placeholder="Model"
            value={newCar.model}
            onChange={e => setNewCar({ ...newCar, model: e.target.value })}
            style={{ margin: '5px', padding: '8px' }}
            required
          />
          <input
            placeholder="Year"
            type="number"
            value={newCar.year}
            onChange={e => setNewCar({ ...newCar, year: e.target.value })}
            style={{ margin: '5px', padding: '8px' }}
            required
          />
          <input
            placeholder="Price per day"
            type="number"
            step="0.01"
            value={newCar.price}
            onChange={e => setNewCar({ ...newCar, price: e.target.value })}
            style={{ margin: '5px', padding: '8px' }}
            required
          />
          <button type="submit" style={{ padding: '8px 16px', marginLeft: '5px' }}>Add Car</button>
        </form>
      )}

      <div>
        <h3>Current Cars ({cars.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
          {Array.isArray(cars) && cars.map((car) => (
            <div key={car._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '4px' }}>
              <h4>{car.make} {car.model}</h4>
              <p>Year: {car.year}</p>
              <p>Price: ${car.price}/day</p>
              <p>Status: <span style={{ color: car.available ? 'green' : 'red' }}>
                {car.available ? 'Available' : 'Rented'}
              </span></p>
            </div>
          ))}
        </div>

        {(!Array.isArray(cars) || cars.length === 0) && (
          <p>No cars available. Click "Seed Sample Cars" to add sample data.</p>
        )}
      </div>
    </div>
  );
}
