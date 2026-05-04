// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BRAND_LOGO_SRC = '/@fs/C:/Users/PRITHVIRAJ/.cursor/projects/c-Users-PRITHVIRAJ-Downloads-royal-edge-v2-1-with-gallery-royal-edge-upgraded/assets/c__Users_PRITHVIRAJ_AppData_Roaming_Cursor_User_workspaceStorage_dc93458ab67a09ced59c38da9f6124e1_images_ChatGPT_Image_May_4__2026__06_21_59_PM-2650c734-88d5-4636-bbf4-811c09a497e6.png';
const BRAND_LOGO_FALLBACK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23e8c97a"/><stop offset="100%" stop-color="%23c9a84c"/></linearGradient></defs><rect width="240" height="240" rx="120" fill="%230d0d0d"/><circle cx="120" cy="120" r="116" fill="none" stroke="url(%23g)" stroke-width="5"/><text x="120" y="142" text-anchor="middle" font-family="Segoe UI, Arial" font-size="82" font-weight="700" fill="url(%23g)">RE</text></svg>';
const OWNER_PASSWORD = 'RoyalEdge';

export default function LoginPage() {
  const [form,    setForm]    = useState({ name: '', email: '', phone: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [ownerMode, setOwnerMode] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState('');

  const { login } = useAuth();
  const navigate  = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (ownerMode && ownerPassword !== OWNER_PASSWORD) {
        throw new Error('Invalid owner password.');
      }

      const localUser = {
        id: `guest-${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        role: ownerMode ? 'owner' : 'user',
      };
      const localToken = `guest-token-${Date.now()}`;
      login(localToken, localUser);
      navigate(ownerMode ? '/admin' : '/user');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <img
            src={BRAND_LOGO_SRC}
            alt="Royal Edge logo"
            onError={(e) => { e.currentTarget.src = BRAND_LOGO_FALLBACK; }}
            style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '50%', border: '2px solid rgba(201,168,76,0.45)', marginBottom: '12px' }}
          />
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--gold)', letterSpacing: '2px' }}>
            ✦ ROYAL EDGE
          </h1>
          <p style={{ color: 'var(--gray)', marginTop: '6px', fontSize: '14px' }}>
            Unisex Luxury Salon
          </p>
        </div>

        <div className="card">
          <div style={{ marginBottom: '24px', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--gold)', marginBottom: '8px', fontSize: '20px' }}>Enter Royal Edge</h2>
            <p style={{ color: 'var(--gray)', fontSize: '13px' }}>
              For now, everyone can continue by entering basic details.
            </p>
          </div>

          {error && <div className="alert alert-error">⚠ {error}</div>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handle} placeholder="Your full name" required />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={handle} placeholder="10-digit phone number" required />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" required />
            </div>

            <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                id="ownerMode"
                type="checkbox"
                checked={ownerMode}
                onChange={(e) => {
                  setOwnerMode(e.target.checked);
                  if (!e.target.checked) setOwnerPassword('');
                }}
              />
              <label htmlFor="ownerMode" style={{ color: 'var(--gray-light)', fontSize: '13px', cursor: 'pointer' }}>
                Continue as Owner (Demo)
              </label>
            </div>

            {ownerMode && (
              <div className="form-group">
                <label>Owner Password</label>
                <input
                  type="password"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Enter owner password"
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-gold btn-full" disabled={loading} style={{ marginTop: '8px' }}>
              {loading ? 'Please wait...' : 'Continue'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--gray)', fontSize: '13px' }}>
          <Link to="/staff" style={{ color: 'var(--gold)', textDecoration: 'none' }}>
            Meet our team →
          </Link>
        </p>
      </div>
    </div>
  );
}
