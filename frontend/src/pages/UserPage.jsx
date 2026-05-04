// src/pages/UserPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

const SERVICE_RATES = {
  'Haircut': 400,
  'Hair Coloring': 1800,
  'Highlights': 2500,
  'Blowout & Styling': 900,
  'Beard Trim': 250,
  'Shave': 200,
  'Facial': 1200,
  'Head Massage': 600,
  'Keratin Treatment': 4500,
  'Hair Spa': 1500,
  'Manicure': 700,
  'Pedicure': 900,
  'Eyebrow Threading': 120,
  'Waxing': 800,
  'Bridal Package': 9000,
};
const SERVICES = Object.keys(SERVICE_RATES);

const TIME_SLOTS = [
  '9:00 AM','9:30 AM','10:00 AM','10:30 AM',
  '11:00 AM','11:30 AM','12:00 PM','12:30 PM',
  '1:00 PM','1:30 PM','2:00 PM','2:30 PM',
  '3:00 PM','3:30 PM','4:00 PM','4:30 PM',
  '5:00 PM','5:30 PM','6:00 PM','6:30 PM',
];
const LOCAL_BARBERS = ['Tejas Patil', 'Rohan Jadhav', 'Priyanka Sharma', 'Ayesha Kapoor'];
const LOCAL_BOOKINGS_KEY = 'royal_guest_bookings';
const MIN_ADVANCE = 100;
const UPI_ID = 'ghorpadeprithviraj005@okicici';

export default function UserPage() {
  const { user, token } = useAuth();

  const [form, setForm] = useState({
    customer_name:  user?.name  || '',
    customer_email: user?.email || '',
    customer_phone: user?.phone || '',
    service:        '',
    appointment_date: '',
    time_slot:      '',
    notes:          '',
  });

  const [slotData,   setSlotData]   = useState({});
  const [loadSlots,  setLoadSlots]  = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success,    setSuccess]    = useState(null);
  const [error,      setError]      = useState('');
  const [pendingBooking, setPendingBooking] = useState(null);
  const [advanceAmount, setAdvanceAmount] = useState(MIN_ADVANCE);

  // Fetch slot availability when date changes
  useEffect(() => {
    if (!form.appointment_date) { setSlotData({}); return; }
    setLoadSlots(true);
    apiFetch(`/bookings/slots?date=${form.appointment_date}`)
      .then((res) => setSlotData(res.data.slots))
      .catch(() => {})
      .finally(() => setLoadSlots(false));
  }, [form.appointment_date]);

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name === 'appointment_date') setForm((f) => ({ ...f, time_slot: '', appointment_date: e.target.value }));
    if (e.target.name === 'service') {
      const selectedRate = SERVICE_RATES[e.target.value] || MIN_ADVANCE;
      setAdvanceAmount(Math.max(MIN_ADVANCE, Math.min(selectedRate, advanceAmount)));
    }
  };

  const resetFormAfterBooking = () => {
    setForm((f) => ({
      ...f, service: '', appointment_date: '', time_slot: '', notes: ''
    }));
    setAdvanceAmount(MIN_ADVANCE);
    setSlotData({});
    setPendingBooking(null);
  };

  const finalizeBooking = async () => {
    setError('');
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...pendingBooking,
          notes: `${pendingBooking.notes || ''} | Advance Paid: INR ${advanceAmount} (demo)`.trim(),
        }),
      }, token);

      setSuccess({
        message: res.message,
        barber:  res.data.booking.barber,
        date:    new Date(res.data.booking.appointment_date).toDateString(),
        time:    res.data.booking.time_slot,
        service: res.data.booking.service,
        advancePaid: advanceAmount,
        totalAmount: SERVICE_RATES[res.data.booking.service] || 0,
      });

      resetFormAfterBooking();
    } catch (err) {
      const localBooking = {
        _id: `local-${Date.now()}`,
        ...pendingBooking,
        barber: LOCAL_BARBERS[Math.floor(Math.random() * LOCAL_BARBERS.length)],
        status: 'pending',
        advance_paid: advanceAmount,
        total_amount: SERVICE_RATES[pendingBooking.service] || 0,
        appointment_date: pendingBooking.appointment_date,
        createdAt: new Date().toISOString(),
      };

      const existing = JSON.parse(localStorage.getItem(LOCAL_BOOKINGS_KEY) || '[]');
      localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify([localBooking, ...existing]));

      setSuccess({
        message: 'Appointment booked successfully (local mode).',
        barber: localBooking.barber,
        date: new Date(localBooking.appointment_date).toDateString(),
        time: localBooking.time_slot,
        service: localBooking.service,
        advancePaid: advanceAmount,
        totalAmount: SERVICE_RATES[localBooking.service] || 0,
      });
      resetFormAfterBooking();
      setError('');
    } finally {
      setSubmitting(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess(null);

    const totalAmount = SERVICE_RATES[form.service] || 0;
    if (!totalAmount) {
      setError('Please select a valid service to continue payment.');
      return;
    }

    if (advanceAmount < MIN_ADVANCE || advanceAmount > totalAmount) {
      setError(`Advance must be between INR ${MIN_ADVANCE} and INR ${totalAmount}.`);
      return;
    }

    setPendingBooking({ ...form });
  };

  const today = new Date().toISOString().split('T')[0];
  const selectedServiceAmount = SERVICE_RATES[form.service] || 0;
  const upiLink = `upi://pay?pa=${UPI_ID}&pn=Prithviraj%20Ghorpade&am=${advanceAmount}&cu=INR&tn=Royal%20Edge%20Advance%20Booking`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(upiLink)}`;

  return (
    <div>
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <div className="divider" />
        <p>Choose your service, date, and time. We'll assign the best stylist for you.</p>
      </div>

      <div className="container" style={{ paddingBottom: '60px' }}>
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>

          {success && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(76,175,130,0.15), rgba(201,168,76,0.1))',
              border: '1px solid rgba(76,175,130,0.4)',
              borderRadius: 'var(--radius-lg)',
              padding: '28px',
              marginBottom: '28px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>✦</div>
              <h2 style={{ color: 'var(--success)', marginBottom: '8px' }}>Booking Confirmed!</h2>
              <p style={{ color: 'var(--gray-light)', fontSize: '15px', marginBottom: '20px' }}>
                {success.service} on {success.date} at {success.time}
              </p>
              <p style={{ color: 'var(--gray-light)', fontSize: '14px', marginBottom: '14px' }}>
                Advance Paid: <strong>INR {success.advancePaid}</strong> / Total: INR {success.totalAmount}
              </p>
              <div style={{
                background: 'rgba(201,168,76,0.1)',
                border: '1px solid rgba(201,168,76,0.3)',
                borderRadius: 'var(--radius)',
                padding: '16px 24px',
                display: 'inline-block',
              }}>
                <span style={{ color: 'var(--gold)', fontSize: '18px', fontWeight: 700 }}>
                  👤 {success.barber} will attend you
                </span>
              </div>
            </div>
          )}

          {error && <div className="alert alert-error">⚠ {error}</div>}

          <div className="card">
            <h2 style={{ marginBottom: '24px', fontSize: '20px', color: 'var(--gold)' }}>
              Appointment Details
            </h2>

            <div style={{ marginBottom: '20px', background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: '10px', padding: '14px' }}>
              <p style={{ marginBottom: '10px', fontWeight: 600, color: 'var(--gold)' }}>Service Rates (premium estimate)</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '6px 12px', fontSize: '13px' }}>
                {Object.entries(SERVICE_RATES).map(([serviceName, amount]) => (
                  <React.Fragment key={serviceName}>
                    <span style={{ color: 'var(--gray-light)' }}>{serviceName}</span>
                    <span style={{ color: 'var(--gray-light)', fontWeight: 600 }}>INR {amount}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <form onSubmit={submit}>
              {/* Customer Info */}
              <div className="grid-2">
                <div className="form-group">
                  <label>Full Name</label>
                  <input name="customer_name" value={form.customer_name} onChange={handle}
                    placeholder="Your full name" required />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input name="customer_phone" value={form.customer_phone} onChange={handle}
                    placeholder="10-digit number" required />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input name="customer_email" type="email" value={form.customer_email} onChange={handle}
                  placeholder="you@example.com" required />
              </div>

              {/* Service */}
              <div className="form-group">
                <label>Select Service</label>
                <select name="service" value={form.service} onChange={handle} required>
                  <option value="">-- Choose a Service --</option>
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>{s} (INR {SERVICE_RATES[s]})</option>
                  ))}
                </select>
              </div>

              {selectedServiceAmount > 0 && (
                <div style={{ marginBottom: '20px', padding: '14px', background: 'rgba(76,175,130,0.08)', border: '1px solid rgba(76,175,130,0.3)', borderRadius: '10px' }}>
                  <p style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--gray-light)' }}>
                    Total amount for selected service: <strong>INR {selectedServiceAmount}</strong>
                  </p>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--gray-light)' }}>
                    Advance Payment (min INR {MIN_ADVANCE}, max INR {selectedServiceAmount})
                  </label>
                  <input
                    type="number"
                    min={MIN_ADVANCE}
                    max={selectedServiceAmount}
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(Number(e.target.value || 0))}
                    required
                  />
                </div>
              )}

              {/* Date & Time */}
              <div className="grid-2">
                <div className="form-group">
                  <label>Appointment Date</label>
                  <input name="appointment_date" type="date" value={form.appointment_date}
                    onChange={handle} min={today} required />
                </div>

                <div className="form-group">
                  <label>Time Slot</label>
                  {!form.appointment_date ? (
                    <select disabled>
                      <option>Select a date first</option>
                    </select>
                  ) : loadSlots ? (
                    <select disabled><option>Loading slots...</option></select>
                  ) : (
                    <select name="time_slot" value={form.time_slot} onChange={handle} required>
                      <option value="">-- Choose a Time --</option>
                      {TIME_SLOTS.map((slot) => {
                        const info = slotData[slot];
                        const full = info?.isFull;
                        return (
                          <option key={slot} value={slot} disabled={full}>
                            {slot} {full ? '— FULL' : info ? `(${info.available} open)` : ''}
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>
              </div>

              {/* Slot availability visual */}
              {form.appointment_date && !loadSlots && Object.keys(slotData).length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <p style={{ fontSize: '12px', color: 'var(--gray)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Slot Availability for {new Date(form.appointment_date + 'T00:00:00').toDateString()}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {Object.entries(slotData).map(([slot, info]) => (
                      <div
                        key={slot}
                        onClick={() => !info.isFull && setForm((f) => ({ ...f, time_slot: slot }))}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: info.isFull ? 'not-allowed' : 'pointer',
                          background: form.time_slot === slot
                            ? 'var(--gold)'
                            : info.isFull
                              ? 'rgba(229,83,83,0.12)'
                              : 'rgba(76,175,130,0.12)',
                          color: form.time_slot === slot
                            ? 'var(--black)'
                            : info.isFull
                              ? 'var(--error)'
                              : 'var(--success)',
                          border: `1px solid ${form.time_slot === slot
                            ? 'var(--gold)'
                            : info.isFull
                              ? 'rgba(229,83,83,0.3)'
                              : 'rgba(76,175,130,0.3)'}`,
                        }}
                      >
                        {slot}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="form-group">
                <label>Special Requests (optional)</label>
                <textarea name="notes" value={form.notes} onChange={handle}
                  rows={3} placeholder="Any preferences or notes for your stylist..." />
              </div>

              <button type="submit" className="btn btn-gold btn-full" disabled={submitting}>
                Proceed to Payment
              </button>
            </form>
          </div>

          {pendingBooking && (
            <div className="card" style={{ marginTop: '18px' }}>
              <h2 style={{ marginBottom: '12px', fontSize: '20px', color: 'var(--gold)' }}>
                Advance Payment (Demo)
              </h2>
              <p style={{ color: 'var(--gray-light)', marginBottom: '10px' }}>
                Scan the QR and pay minimum INR {MIN_ADVANCE} or any amount up to full service value.
              </p>
              <p style={{ color: 'var(--gray)', marginBottom: '14px' }}>
                UPI ID: {UPI_ID}
              </p>
              <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                <img src={qrUrl} alt="UPI QR for advance booking" style={{ width: '260px', maxWidth: '100%', borderRadius: '10px', background: '#fff', padding: '10px' }} />
              </div>
              <button type="button" className="btn btn-gold btn-full" onClick={finalizeBooking} disabled={submitting}>
                {submitting ? 'Confirming...' : 'I Have Paid - Confirm Booking (Demo)'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
