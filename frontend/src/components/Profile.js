import React, { useState, useEffect } from 'react';
import { getProfile, updateProfile, changePassword } from '../api';

function Profile({ farmer: initialFarmer, onLogout, onUpdate }) {
  const [farmer, setFarmer] = useState(initialFarmer);
  
  // 'view' | 'edit_profile' | 'change_password'
  const [mode, setMode] = useState('view');

  // Form states
  const [form, setForm] = useState({ name: '', village: '', currentPassword: '', newPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch fresh profile on load
  useEffect(() => {
    getProfile()
      .then(res => {
        setFarmer(res.data.farmer);
        setForm(prev => ({ ...prev, name: res.data.farmer.name, village: res.data.farmer.village }));
      })
      .catch(() => onLogout()); // Token invalid → logout
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const resetFormPasswords = () => {
    setForm(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.village.trim()) return setError('Name and village are required.');
    if (!form.currentPassword) return setError('Current password is required to save changes.');

    setLoading(true);
    try {
      const payload = { 
        name: form.name, 
        village: form.village, 
        currentPassword: form.currentPassword 
      };

      const res = await updateProfile(payload);
      setFarmer(res.data.farmer);
      onUpdate(res.data.farmer);
      setSuccess('Profile updated successfully!');
      setMode('view');
      resetFormPasswords();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!form.currentPassword || !form.newPassword) return setError('Both fields are required.');
    if (form.newPassword.length < 8) return setError('New password must be at least 8 characters.');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.newPassword)) return setError('New password must contain at least one special character.');

    setLoading(true);
    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setSuccess('Password changed successfully!');
      setMode('view');
      resetFormPasswords();
    } catch (err) {
      setError(err.response?.data?.message || 'Password change failed.');
    } finally {
      setLoading(false);
    }
  };

  const joinDate = farmer?.created_at
    ? new Date(farmer.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* ── Gradient Header ── */}
        <div className="profile-card-header">
          <div className="profile-top-bar">
            <span className="profile-badge">
              <span className="profile-badge-icon">✓</span>
              Registered Farmer
            </span>
            <button onClick={onLogout} className="btn-logout" id="logout-btn">
              Logout
            </button>
          </div>

          <div className="profile-identity">
            <div className="avatar">{farmer?.name?.[0]?.toUpperCase()}</div>
            <div>
              <h1 className="profile-name">{farmer?.name}</h1>
              <p className="profile-subtitle">Member since {joinDate}</p>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="profile-body">
          {mode === 'view' && (
            /* ── VIEW MODE ── */
            <>
              <div className="profile-details">
                <div className="detail-row">
                  <div className="detail-icon green">📞</div>
                  <div className="detail-info">
                    <span className="detail-label">Phone</span>
                    <span className="detail-value">{farmer?.phone}</span>
                  </div>
                </div>
                <div className="detail-row">
                  <div className="detail-icon amber">🏡</div>
                  <div className="detail-info">
                    <span className="detail-label">Village</span>
                    <span className="detail-value">{farmer?.village}</span>
                  </div>
                </div>
                <div className="detail-row">
                  <div className="detail-icon green">📅</div>
                  <div className="detail-info">
                    <span className="detail-label">Registered</span>
                    <span className="detail-value">{joinDate}</span>
                  </div>
                </div>
              </div>

              {success && <p className="success">{success}</p>}

              <div className="btn-row">
                <button
                  className="btn-primary"
                  id="edit-profile-btn"
                  onClick={() => { setMode('edit_profile'); setSuccess(''); resetFormPasswords(); }}
                >
                  ✏️ Edit Profile
                </button>
                <button
                  className="btn-secondary"
                  id="change-password-btn"
                  onClick={() => { setMode('change_password'); setSuccess(''); resetFormPasswords(); }}
                >
                  🔒 Change Password
                </button>
              </div>
            </>
          )}

          {mode === 'edit_profile' && (
            /* ── EDIT PROFILE MODE ── */
            <form onSubmit={handleProfileUpdate} className="profile-edit-form" id="edit-profile-form">
              <div className="form-header" style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--green-900)' }}>Edit Profile</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Update your details</p>
              </div>
              <div className="field">
                <label htmlFor="edit-name">Full Name</label>
                <input
                  id="edit-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="edit-village">Village</label>
                <input
                  id="edit-village"
                  name="village"
                  type="text"
                  value={form.village}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="edit-current-password">
                  Current Password <span className="optional">(required to save)</span>
                </label>
                <input
                  id="edit-current-password"
                  name="currentPassword"
                  type="password"
                  placeholder="Enter current password"
                  value={form.currentPassword}
                  onChange={handleChange}
                />
              </div>

              {error && <p className="error">{error}</p>}

              <div className="btn-row">
                <button type="submit" className="btn-primary" id="save-profile-btn" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  id="cancel-edit-btn"
                  onClick={() => { setMode('view'); setError(''); resetFormPasswords(); }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {mode === 'change_password' && (
            /* ── CHANGE PASSWORD MODE ── */
            <form onSubmit={handlePasswordUpdate} className="profile-edit-form" id="change-password-form">
              <div className="form-header" style={{ marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--green-900)' }}>Security</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Update your password</p>
              </div>
              <div className="field">
                <label htmlFor="pwd-current">Current Password</label>
                <input
                  id="pwd-current"
                  name="currentPassword"
                  type="password"
                  placeholder="Enter current password"
                  value={form.currentPassword}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="pwd-new">New Password</label>
                <input
                  id="pwd-new"
                  name="newPassword"
                  type="password"
                  placeholder="Min. 8 chars, 1 special"
                  value={form.newPassword}
                  onChange={handleChange}
                />
              </div>

              {error && <p className="error">{error}</p>}

              <div className="btn-row">
                <button type="submit" className="btn-primary" id="save-pwd-btn" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  id="cancel-pwd-btn"
                  onClick={() => { setMode('view'); setError(''); resetFormPasswords(); }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
