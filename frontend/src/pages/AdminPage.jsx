// src/pages/AdminPage.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#f5a623', '#4caf82', '#c9a84c', '#e55353'];
const LOCAL_BOOKINGS_KEY = 'royal_guest_bookings';

function buildLocalStats(localBookings) {
  const total = localBookings.length;
  const pending = localBookings.filter((b) => b.status === 'pending').length;
  const completed = localBookings.filter((b) => b.status === 'completed').length;

  const barberMap = {};
  localBookings.forEach((b) => {
    barberMap[b.barber] = (barberMap[b.barber] || 0) + 1;
  });
  const barberStats = Object.entries(barberMap).map(([name, count]) => ({ _id: name, count }));

  const dateMap = {};
  localBookings.forEach((b) => {
    const key = new Date(b.appointment_date).toISOString().slice(0, 10);
    dateMap[key] = (dateMap[key] || 0) + 1;
  });
  const dailyTrend = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, count]) => ({ _id: date, count }));

  return { total, pending, completed, barberStats, dailyTrend };
}

export default function AdminPage() {
  const { token } = useAuth();

  const [stats,    setStats]    = useState(null);
  const [bookings, setBookings] = useState([]);
  const [filter,   setFilter]   = useState('all'); // 'all' | 'pending' | 'completed'
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [updating, setUpdating] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        apiFetch('/bookings/admin/stats', {}, token),
        apiFetch('/bookings/admin/bookings', {}, token),
      ]);
      setStats(statsRes.data);
      setBookings(bookingsRes.data.bookings);
      setError('');
    } catch (err) {
      const localBookings = JSON.parse(localStorage.getItem(LOCAL_BOOKINGS_KEY) || '[]');
      setBookings(localBookings);
      setStats(buildLocalStats(localBookings));
      setError('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const markCompleted = async (id) => {
    setUpdating(id);
    try {
      await apiFetch(`/bookings/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'completed' }),
      }, token);
      setBookings((prev) =>
        prev.map((b) => b._id === id ? { ...b, status: 'completed' } : b)
      );
      // Refresh stats
      const statsRes = await apiFetch('/bookings/admin/stats', {}, token);
      setStats(statsRes.data);
    } catch (err) {
      const updated = bookings.map((b) => b._id === id ? { ...b, status: 'completed' } : b);
      setBookings(updated);
      setStats(buildLocalStats(updated));
      localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(updated));
    } finally {
      setUpdating('');
    }
  };

  const filtered = bookings.filter((b) =>
    filter === 'all' ? true : b.status === filter
  );

  const pieData = stats ? [
    { name: 'Pending',   value: stats.pending },
    { name: 'Completed', value: stats.completed },
  ] : [];

  const barData = stats?.dailyTrend?.map((d) => ({
    date: d._id.slice(5),
    bookings: d.count,
  })) || [];

  return (
    <div>
      <div className="page-header">
        <h1>Owner Dashboard</h1>
        <div className="divider" />
        <p>Manage bookings and track salon performance</p>
      </div>

      <div className="container" style={{ paddingBottom: '60px' }}>
        {loading && <div className="spinner" />}
        {error   && <div className="alert alert-error">⚠ {error}</div>}

        {stats && (
          <>
            {/* Stat Cards */}
            <div className="grid-4" style={{ marginBottom: '32px' }}>
              {[
                { label: 'Total Bookings',   value: stats.total,     color: 'var(--gold)'    },
                { label: 'Pending',          value: stats.pending,   color: 'var(--pending)' },
                { label: 'Completed',        value: stats.completed, color: 'var(--success)' },
                { label: 'Completion Rate',
                  value: stats.total > 0
                    ? `${Math.round((stats.completed / stats.total) * 100)}%`
                    : '0%',
                  color: 'var(--gold-light)' },
              ].map((s) => (
                <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '36px', fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ color: 'var(--gray)', fontSize: '13px', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid-2" style={{ marginBottom: '32px' }}>
              {/* Pie Chart */}
              <div className="card">
                <h3 style={{ color: 'var(--gold)', marginBottom: '20px' }}>Booking Status Ratio</h3>
                {stats.total === 0 ? (
                  <p style={{ color: 'var(--gray)', textAlign: 'center', padding: '40px 0' }}>No bookings yet</p>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'var(--dark-card)', border: '1px solid var(--dark-border)', borderRadius: '8px', color: 'white' }} />
                      <Legend wrapperStyle={{ color: 'var(--gray-light)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Bar Chart - 7-day trend */}
              <div className="card">
                <h3 style={{ color: 'var(--gold)', marginBottom: '20px' }}>7-Day Booking Trend</h3>
                {barData.length === 0 ? (
                  <p style={{ color: 'var(--gray)', textAlign: 'center', padding: '40px 0' }}>No data available</p>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--dark-border)" />
                      <XAxis dataKey="date" tick={{ fill: 'var(--gray)', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'var(--gray)', fontSize: 12 }} allowDecimals={false} />
                      <Tooltip contentStyle={{ background: 'var(--dark-card)', border: '1px solid var(--dark-border)', borderRadius: '8px', color: 'white' }} />
                      <Bar dataKey="bookings" fill="var(--gold)" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Barber Stats */}
            {stats.barberStats?.length > 0 && (
              <div className="card" style={{ marginBottom: '32px' }}>
                <h3 style={{ color: 'var(--gold)', marginBottom: '16px' }}>Bookings per Barber</h3>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {stats.barberStats.map((b, i) => (
                    <div key={b._id} style={{
                      background: 'var(--dark)',
                      border: '1px solid var(--dark-border)',
                      borderRadius: 'var(--radius)',
                      padding: '14px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: `${COLORS[i % COLORS.length]}22`,
                        border: `2px solid ${COLORS[i % COLORS.length]}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '16px',
                      }}>✦</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>{b._id}</div>
                        <div style={{ color: 'var(--gray)', fontSize: '12px' }}>{b.count} bookings</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Bookings Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ color: 'var(--gold)' }}>All Bookings</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['all', 'pending', 'completed'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? 'btn-gold' : 'btn-outline'}`}
                  style={{ textTransform: 'capitalize' }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p style={{ color: 'var(--gray)', textAlign: 'center', padding: '40px 0' }}>
              No {filter === 'all' ? '' : filter} bookings found.
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Barber</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.customer_name}</div>
                        <div style={{ color: 'var(--gray)', fontSize: '12px' }}>{b.customer_phone}</div>
                      </td>
                      <td>{b.service}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {new Date(b.appointment_date).toDateString().slice(4)}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{b.time_slot}</td>
                      <td style={{ color: 'var(--gold)', fontWeight: 600 }}>{b.barber}</td>
                      <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                      <td>
                        {b.status === 'pending' ? (
                          <button
                            className="btn btn-sm btn-gold"
                            disabled={updating === b._id}
                            onClick={() => markCompleted(b._id)}
                          >
                            {updating === b._id ? '...' : '✓ Done'}
                          </button>
                        ) : (
                          <span style={{ color: 'var(--success)', fontSize: '13px' }}>✓ Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
