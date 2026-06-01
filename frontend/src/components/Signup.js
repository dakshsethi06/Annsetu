import React, { useState } from 'react';
import { signup } from '../api';

function Signup({ onSuccess, onGoLogin }) {
  const [form, setForm] = useState({ name: '', phone: '', village: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  // Client-side validation before sending to server
  const validate = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!/^\d{10}$/.test(form.phone)) return 'Phone must be exactly 10 digits.';
    if (!form.village.trim()) return 'Village is required.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) return 'Password must contain at least one special character.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) return setError(validationError);

    setLoading(true);
    try {
      const res = await signup(form);
      onSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Try again.');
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
            New Registration
          </div>
          <h2 className="hero-title">
            Join the Digital<br />
            Farm Network.
          </h2>
          <p className="hero-subtitle">
            Create your profile in minutes. Manage your farm identity, records, and services — all digitally.
          </p>

          <ul className="hero-features">
            <li className="hero-feature">
              <span className="hero-feature-icon">📝</span>
              Quick & easy signup
            </li>
            <li className="hero-feature">
              <span className="hero-feature-icon">🏡</span>
              Link your village profile
            </li>
            <li className="hero-feature">
              <span className="hero-feature-icon">✅</span>
              Verified farmer identity
            </li>
          </ul>
        </div>
        <span className="hero-decoration">🌿</span>
      </div>

      {/* ── Form Panel ── */}
      <div className="auth-form-panel">
        <div className="form-header">
          <h1>Create Account</h1>
          <p>Fill in your details to get started</p>
        </div>

        <form onSubmit={handleSubmit} id="signup-form">
          <div className="field">
            <label htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              placeholder="e.g. Ramesh Kumar"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
            />
          </div>

          <div className="field">
            <label htmlFor="signup-phone">Phone Number</label>
            <input
              id="signup-phone"
              name="phone"
              type="tel"
              placeholder="10-digit number"
              value={form.phone}
              onChange={handleChange}
              maxLength={10}
              autoComplete="tel"
            />
          </div>

          <div className="field">
            <label htmlFor="signup-village">Village</label>
            <input
              id="signup-village"
              name="village"
              type="text"
              placeholder="e.g. Rampur"
              value={form.village}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              placeholder="Min. 8 chars, 1 special"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-primary" id="signup-submit" disabled={loading}>
            {loading ? 'Registering...' : 'Create Account →'}
          </button>
        </form>

        <p className="switch-link">
          Already registered?{' '}
          <button onClick={onGoLogin} className="link-btn" id="go-login">Login here</button>
        </p>
      </div>
    </div>
  );
}

export default Signup;
