// src/pages/MyBookingsPage.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

const LOCAL_BOOKINGS_KEY = 'royal_guest_bookings';

export default function MyBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    apiFetch('/bookings/my', {}, token)
      .then((res) => setBookings(res.data.bookings))
      .catch(() => {
        const localBookings = JSON.parse(localStorage.getItem(LOCAL_BOOKINGS_KEY) || '[]');
        setBookings(localBookings);
        setError('');
      })
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <div className="page-header">
        <h1>My Bookings</h1>
        <div className="divider" />
        <p>Track all your appointments at Royal Edge</p>
      </div>

      <div className="container" style={{ paddingBottom: '60px' }}>
        {loading && <div className="spinner" />}
        {error   && <div className="alert alert-error">⚠ {error}</div>}

        {!loading && bookings.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
            <p style={{ color: 'var(--gray)', fontSize: '18px' }}>No bookings yet.</p>
            <a href="/user" className="btn btn-gold" style={{ marginTop: '20px', display: 'inline-flex' }}>
              Book an Appointment
            </a>
          </div>
        )}

        {bookings.map((b) => (
          <div key={b._id} className="card" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ color: 'var(--gold)', marginBottom: '6px' }}>{b.service}</h3>
                <p style={{ color: 'var(--gray-light)', fontSize: '14px' }}>
                  📅 {new Date(b.appointment_date).toDateString()} &nbsp;•&nbsp; 🕐 {b.time_slot}
                </p>
                <p style={{ color: 'var(--gold)', fontSize: '14px', marginTop: '8px', fontWeight: 600 }}>
                  👤 {b.barber} will attend you
                </p>
                {b.notes && (
                  <p style={{ color: 'var(--gray)', fontSize: '13px', marginTop: '4px' }}>
                    Note: {b.notes}
                  </p>
                )}
              </div>
              <span className={`badge badge-${b.status}`}>{b.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
