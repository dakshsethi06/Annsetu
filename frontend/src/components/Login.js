import React, { useState } from 'react';
import { login } from '../api';

function Login({ onSuccess, onGoSignup }) {
  const [form, setForm] = useState({ phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.phone || !form.password) return setError('Both fields are required.');

    setLoading(true);
    try {
      const res = await login(form);
      onSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* ── Hero Panel ── */}
      <div className="auth-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            Farmer Portal
          </div>
          <h2 className="hero-title">
            Welcome Back,<br />
            Farmer.
          </h2>
          <p className="hero-subtitle">
            Access your digital profile, manage records, and stay connected — all from one place.
          </p>

          <ul className="hero-features">
            <li className="hero-feature">
              <span className="hero-feature-icon">📱</span>
              Instant digital access
            </li>
            <li className="hero-feature">
              <span className="hero-feature-icon">🔒</span>
              Secure & encrypted
            </li>
            <li className="hero-feature">
              <span className="hero-feature-icon">🌱</span>
              Built for farmers
            </li>
          </ul>
        </div>
        <span className="hero-decoration">🌾</span>
      </div>

      {/* ── Form Panel ── */}
      <div className="auth-form-panel">
        <div className="form-header">
          <h1>Login</h1>
          <p>Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} id="login-form">
          <div className="field">
            <label htmlFor="login-phone">Phone Number</label>
            <input
              id="login-phone"
              name="phone"
              type="tel"
              placeholder="Your registered phone"
              value={form.phone}
              onChange={handleChange}
              maxLength={10}
              autoComplete="tel"
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="Your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
          </div>

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-primary" id="login-submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login →'}
          </button>
        </form>

        <p className="switch-link">
          New farmer?{' '}
          <button onClick={onGoSignup} className="link-btn" id="go-signup">Register here</button>
        </p>
      </div>
    </div>
  );
}

export default Login;
