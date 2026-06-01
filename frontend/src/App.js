import React, { useState, useEffect } from 'react';
import Signup from './components/Signup';
import Login from './components/Login';
import Profile from './components/Profile';
import './App.css';

function App() {
  const [page, setPage] = useState('login'); // 'login' | 'signup' | 'profile'
  const [farmer, setFarmer] = useState(null);

  useEffect(() => {
    // If token exists, go to profile
    const token = localStorage.getItem('token');
    const saved = localStorage.getItem('farmer');
    if (token && saved) {
      setFarmer(JSON.parse(saved));
      setPage('profile');
    }
  }, []);

  const handleAuthSuccess = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('farmer', JSON.stringify(data.farmer));
    setFarmer(data.farmer);
    setPage('profile');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('farmer');
    setFarmer(null);
    setPage('login');
  };

  const handleProfileUpdate = (updatedFarmer) => {
    localStorage.setItem('farmer', JSON.stringify(updatedFarmer));
    setFarmer(updatedFarmer);
  };

  return (
    <div className="app">
      {/* ── Glassmorphic Navbar ── */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="navbar-brand">
            <span className="navbar-logo">🌾</span>
            <div>
              <div className="navbar-title">FarmConnect</div>
              <div className="navbar-subtitle">Farmer Portal</div>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="main-content">
        {page === 'login' && (
          <Login
            onSuccess={handleAuthSuccess}
            onGoSignup={() => setPage('signup')}
          />
        )}
        {page === 'signup' && (
          <Signup
            onSuccess={handleAuthSuccess}
            onGoLogin={() => setPage('login')}
          />
        )}
        {page === 'profile' && (
          <Profile
            farmer={farmer}
            onLogout={handleLogout}
            onUpdate={handleProfileUpdate}
          />
        )}
      </main>
    </div>
  );
}

export default App;
