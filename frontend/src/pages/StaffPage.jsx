// src/pages/StaffPage.jsx
import React from 'react';

const STAFF = [
  {
    name:           'Tejas Patil',
    gender:         'Male',
    role:           'Senior Hair Stylist',
    qualification:  'Graduated from Mumbai University — Cosmetology & Hair Design',
    experience:     '8 years',
    speciality:     'Modern cuts, fades, beard styling',
    emoji:          '✂️',
    color:          '#c9a84c',
  },
  {
    name:           'Rohan Jadhav',
    gender:         'Male',
    role:           'Owner & Master Barber',
    qualification:  'Graduated from Mumbai University — Barbering & Salon Management',
    experience:     '12 years',
    speciality:     'Classic shaves, hair treatments, salon management',
    emoji:          '👑',
    color:          '#e8c97a',
    isOwner:        true,
  },
  {
    name:           'Priyanka Sharma',
    gender:         'Female',
    role:           'Hair Colorist & Stylist',
    qualification:  'Graduated from Mumbai University — Hair Coloring & Aesthetics',
    experience:     '6 years',
    speciality:     'Balayage, highlights, keratin treatments, bridal styling',
    emoji:          '🎨',
    color:          '#d4a0c0',
  },
  {
    name:           'Ayesha Kapoor',
    gender:         'Female',
    role:           'Beauty & Skin Care Expert',
    qualification:  'Graduated from Mumbai University — Beauty Therapy & Skincare',
    experience:     '5 years',
    speciality:     'Facials, threading, waxing, manicure & pedicure',
    emoji:          '💆',
    color:          '#a0c4d4',
  },
];

export default function StaffPage() {
  return (
    <div>
      <div className="page-header">
        <h1>Meet Our Team</h1>
        <div className="divider" />
        <p>Skilled professionals dedicated to making you look and feel your best</p>
      </div>

      <div className="container" style={{ paddingBottom: '60px' }}>
        <div className="grid-2" style={{ gap: '28px' }}>
          {STAFF.map((s) => (
            <div
              key={s.name}
              className="card"
              style={{ position: 'relative', overflow: 'hidden' }}
            >
              {/* Decorative top bar */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
                background: `linear-gradient(90deg, ${s.color}, transparent)`,
              }} />

              {/* Avatar */}
              <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '80px', height: '80px', borderRadius: '50%',
                  background: `${s.color}22`,
                  border: `2px solid ${s.color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '32px', flexShrink: 0,
                }}>
                  {s.emoji}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--white)' }}>
                      {s.name}
                    </h2>
                    {s.isOwner && (
                      <span style={{
                        background: 'rgba(201,168,76,0.15)',
                        color: 'var(--gold)',
                        border: '1px solid rgba(201,168,76,0.3)',
                        borderRadius: '20px',
                        padding: '2px 10px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        Owner
                      </span>
                    )}
                  </div>
                  <p style={{ color: s.color, fontSize: '14px', fontWeight: 600, marginTop: '2px' }}>
                    {s.role}
                  </p>
                  <p style={{ color: 'var(--gray)', fontSize: '13px', marginTop: '2px' }}>
                    {s.gender} &nbsp;•&nbsp; {s.experience} experience
                  </p>
                </div>
              </div>

              <div className="gold-line" style={{ margin: '20px 0' }} />

              {/* Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <p style={{ fontSize: '11px', color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 700, marginBottom: '4px' }}>
                    🎓 Qualification
                  </p>
                  <p style={{ color: 'var(--gray-light)', fontSize: '14px' }}>{s.qualification}</p>
                </div>

                <div>
                  <p style={{ fontSize: '11px', color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 700, marginBottom: '4px' }}>
                    ⭐ Speciality
                  </p>
                  <p style={{ color: 'var(--gray-light)', fontSize: '14px' }}>{s.speciality}</p>
                </div>

                <div>
                  <p style={{ fontSize: '11px', color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 700, marginBottom: '4px' }}>
                    📅 Experience
                  </p>
                  <p style={{ color: s.color, fontSize: '14px', fontWeight: 700 }}>{s.experience} in the industry</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div style={{ textAlign: 'center', marginTop: '48px' }}>
          <p style={{ color: 'var(--gray)', marginBottom: '16px' }}>
            Ready to experience Royal Edge craftsmanship?
          </p>
          <a href="/user" className="btn btn-gold" style={{ display: 'inline-flex', gap: '8px' }}>
            ✦ Book an Appointment
          </a>
        </div>
      </div>
    </div>
  );
}
