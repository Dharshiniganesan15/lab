import React, { useState, useEffect } from 'react';
import Register from './Register';
import Login from './Login';
import AdminPanel from './AdminPanel';

export default function App() {
  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);
  const [currentView, setCurrentView] = useState('register'); // 'register', 'login', 'user', 'admin'

  useEffect(() => {
    // Check for existing user in localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setCurrentView(userData.role === 'admin' ? 'admin' : 'user');
      
      // Load cars if user is logged in
      fetchCars();
    }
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

  const handleAuth = (userData) => {
    setUser(userData.user);
    localStorage.setItem('user', JSON.stringify(userData.user));
    localStorage.setItem('token', userData.token);
    setCurrentView(userData.user.role === 'admin' ? 'admin' : 'user');
    fetchCars();
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setCurrentView('register');
    setCars([]);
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

  // Show Register/Login forms
  if (currentView === 'register') {
    return (
      <div>
        <Register onAuth={handleAuth} />
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p>Already have an account? <button onClick={() => setCurrentView('login')} style={{ color: '#007bff', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Login here</button></p>
        </div>
      </div>
    );
  }

  if (currentView === 'login') {
    return (
      <div>
        <Login onAuth={handleAuth} />
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p>Don't have an account? <button onClick={() => setCurrentView('register')} style={{ color: '#007bff', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Register here</button></p>
        </div>
      </div>
    );
  }

  // Show Admin Panel
  if (currentView === 'admin') {
    return <AdminPanel user={user} onLogout={handleLogout} />;
  }

  // Show User Dashboard
  return (
    <div>
      <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc' }}>
        <h1>Car Rental Service</h1>
        <div>
          <span>Welcome, {user.name} (User)</span>
          <button onClick={handleLogout} style={{ marginLeft: '1rem' }}>Logout</button>
        </div>
      </nav>

      <main style={{ padding: '1rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <h2>Available Cars for Rent</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {Array.isArray(cars) && cars.filter(car => car && car.available).map((car) => (
            <div key={car._id} style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '4px' }}>
              <h3>{car.make} {car.model}</h3>
              <p>Year: {car.year}</p>
              <p>Price: ${car.price}/day</p>
              <p>Status: <span style={{ color: 'green' }}>Available</span></p>
              <button style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>
                Rent Now
              </button>
            </div>
          ))}
        </div>

        {(!Array.isArray(cars) || cars.filter(car => car && car.available).length === 0) && (
          <div>
            <p>No cars available for rent at the moment.</p>
          </div>
        )}
      </main>
    </div>
  );
}
