// src/pages/GalleryPage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

// ── Gallery Data ──────────────────────────────────
const SERVICE_CUTS = [
  {
    id: 1,
    img: '/gallery/GalleryPage (1).jpg',
    title: 'Precision Haircut',
    tag: "Men's",
    desc: 'Classic scissor cut with blended sides and textured top.',
  },
  {
    id: 2,
    img: '/gallery/GalleryPage (2).jpg',
    title: 'Fade & Taper',
    tag: "Men's",
    desc: 'Clipper fade with a sharp taper – the signature Royal Edge look.',
  },
  {
    id: 3,
    img: '/gallery/GalleryPage (3).jpg',
    title: 'Straight Razor Shave',
    tag: 'Shave',
    desc: 'Hot-towel ritual with straight razor for a glass-smooth finish.',
  },
  {
    id: 4,
    img: '/gallery/GalleryPage (4).jpg',
    title: 'Scalp & Hair Wash',
    tag: 'Treatment',
    desc: 'Relaxing shampoo and deep-condition treatment at the wash basin.',
  },
  {
    id: 5,
    img: '/gallery/GalleryPage (5).jpg',
    title: 'Beard Sculpt & Trim',
    tag: 'Beard',
    desc: 'Shape, edge and define your beard with expert precision.',
  },
  {
    id: 6,
    img: '/gallery/GalleryPage (6).jpg',
    title: 'Blowout & Style',
    tag: "Men's",
    desc: 'Blow-dry and product finish for a polished everyday look.',
  },
  {
    id: 7,
    img: '/gallery/GalleryPage (7).jpg',
    title: 'Style Finish',
    tag: "Men's",
    desc: 'Hot tools and matte clay used to define and set the final style.',
  },
  {
    id: 8,
    img: '/gallery/GalleryPage (1).avif',
    title: "Women's Blowout",
    tag: "Women's",
    desc: 'Volumising blowout using round brush for bounce and shine.',
  },
];

const RESULTS = [
  {
    id: 1,
    img: '/gallery/GalleryPage (8).jpg',
    title: 'Layered Lob',
    tag: "Women's",
    rating: 5,
    review: 'Priyanka gave me exactly what I wanted. The layers are perfect and my hair feels so healthy!',
    reviewer: 'Sneha R.',
  },
  {
    id: 2,
    img: '/gallery/GalleryPage.jsx.jpg',
    title: 'Textured Mid-Length',
    tag: "Women's",
    rating: 5,
    review: 'Came in with split ends and left feeling like a new person. 10/10 would recommend Royal Edge.',
    reviewer: 'Ananya K.',
  },
  {
    id: 3,
    img: '/gallery/GalleryPage.jsx (2).jpg',
    title: 'Sleek Bob',
    tag: "Women's",
    rating: 5,
    review: 'Ayesha understood my vision instantly. The cut is clean, sharp, and exactly on trend.',
    reviewer: 'Meghna P.',
  },
  {
    id: 4,
    img: '/gallery/GalleryPage.jsx (3).jpg',
    title: 'Blonde Lob',
    tag: 'Color',
    rating: 5,
    review: 'Got balayage + a trim. The color blending is stunning and natural. Will be back every 8 weeks!',
    reviewer: 'Riya T.',
  },
  {
    id: 5,
    img: '/gallery/GalleryPage.jsx (4).jpg',
    title: 'Shoulder-Length Cut',
    tag: "Women's",
    rating: 5,
    review: 'Finally found a stylist who gets my fine hair. The shape is amazing and the volume lasts days.',
    reviewer: 'Pooja M.',
  },
  {
    id: 6,
    img: '/gallery/GalleryPage.jsx (5).jpg',
    title: 'Brunette Bob with Highlights',
    tag: 'Color',
    rating: 5,
    review: 'The highlights are so natural. Everyone asked who did my hair. Royal Edge is the answer!',
    reviewer: 'Divya S.',
  },
];

const TABS = ['All', "Men's", "Women's", 'Beard', 'Color', 'Shave', 'Treatment'];

function StarRating({ count }) {
  return (
    <span style={{ color: 'var(--gold)', fontSize: '14px', letterSpacing: '2px' }}>
      {'★'.repeat(count)}{'☆'.repeat(5 - count)}
    </span>
  );
}

function ServiceCard({ item }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: 'var(--dark-card)',
        border: '1px solid var(--dark-border)',
        transition: 'var(--transition)',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? 'var(--shadow-gold)' : 'var(--shadow)',
      }}
    >
      <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
        <img
          src={item.img}
          alt={item.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
            transform: hovered ? 'scale(1.06)' : 'scale(1)',
          }}
        />
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))',
          color: 'var(--black)',
          fontSize: '11px',
          fontWeight: 700,
          padding: '4px 10px',
          borderRadius: '20px',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
        }}>
          {item.tag}
        </div>
      </div>
      <div style={{ padding: '18px' }}>
        <h3 style={{ color: 'var(--white)', fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
          {item.title}
        </h3>
        <p style={{ color: 'var(--gray)', fontSize: '13px', lineHeight: '1.5' }}>
          {item.desc}
        </p>
      </div>
    </div>
  );
}

function ResultCard({ item }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: 'var(--dark-card)',
        border: `1px solid ${hovered ? 'rgba(201,168,76,0.4)' : 'var(--dark-border)'}`,
        transition: 'var(--transition)',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? 'var(--shadow-gold)' : 'var(--shadow)',
      }}
    >
      <div style={{ position: 'relative', height: '300px', overflow: 'hidden' }}>
        <img
          src={item.img}
          alt={item.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transition: 'transform 0.4s ease',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
          }}
        />
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          background: 'rgba(13,13,13,0.85)',
          border: '1px solid rgba(201,168,76,0.4)',
          color: 'var(--gold)',
          fontSize: '11px',
          fontWeight: 700,
          padding: '4px 10px',
          borderRadius: '20px',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          backdropFilter: 'blur(4px)',
        }}>
          {item.tag}
        </div>
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '80px',
          background: 'linear-gradient(transparent, rgba(13,13,13,0.95))',
        }} />
      </div>
      <div style={{ padding: '18px 20px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
          <h3 style={{ color: 'var(--white)', fontSize: '15px', fontWeight: 700 }}>
            {item.title}
          </h3>
          <StarRating count={item.rating} />
        </div>
        <p style={{
          color: 'var(--gray-light)',
          fontSize: '13px',
          lineHeight: '1.6',
          fontStyle: 'italic',
          marginBottom: '10px',
          borderLeft: '2px solid var(--gold)',
          paddingLeft: '10px',
        }}>
          "{item.review}"
        </p>
        <p style={{ color: 'var(--gold)', fontSize: '12px', fontWeight: 600 }}>
          — {item.reviewer}
        </p>
      </div>
    </div>
  );
}

export default function GalleryPage() {
  const [activeTab, setActiveTab] = useState('All');

  const filterFn = (item) => activeTab === 'All' || item.tag === activeTab;
  const filteredCuts = SERVICE_CUTS.filter(filterFn);
  const filteredResults = RESULTS.filter(filterFn);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1>Our Work</h1>
        <div className="divider" />
        <p>Real cuts. Real results. See what Royal Edge can do for you.</p>
      </div>

      <div className="container" style={{ paddingBottom: '80px' }}>

        {/* Filter Tabs */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          justifyContent: 'center',
          marginBottom: '48px',
        }}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 20px',
                borderRadius: '24px',
                border: '1.5px solid',
                borderColor: activeTab === tab ? 'var(--gold)' : 'var(--dark-border)',
                background: activeTab === tab
                  ? 'linear-gradient(135deg, var(--gold), var(--gold-dark))'
                  : 'transparent',
                color: activeTab === tab ? 'var(--black)' : 'var(--gray)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'var(--transition)',
                letterSpacing: '0.3px',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── SERVICE CUTS SECTION ─────────────────── */}
        {filteredCuts.length > 0 && (
          <section style={{ marginBottom: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
              <div style={{ width: '3px', height: '28px', background: 'linear-gradient(var(--gold), var(--gold-dark))', borderRadius: '2px' }} />
              <h2 style={{ color: 'var(--white)', fontSize: '22px', fontWeight: 700 }}>
                ✂ In The Chair
              </h2>
              <span style={{ color: 'var(--gray)', fontSize: '13px' }}>— Our Stylists at Work</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '20px',
            }}>
              {filteredCuts.map((item) => (
                <ServiceCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* ── RESULTS SECTION ──────────────────────── */}
        {filteredResults.length > 0 && (
          <section style={{ marginBottom: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
              <div style={{ width: '3px', height: '28px', background: 'linear-gradient(var(--gold), var(--gold-dark))', borderRadius: '2px' }} />
              <h2 style={{ color: 'var(--white)', fontSize: '22px', fontWeight: 700 }}>
                ✦ Results & Reviews
              </h2>
              <span style={{ color: 'var(--gray)', fontSize: '13px' }}>— Happy Clients</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px',
            }}>
              {filteredResults.map((item) => (
                <ResultCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {filteredCuts.length === 0 && filteredResults.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--gray)' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>✦</div>
            <p>No items in this category yet.</p>
          </div>
        )}

        {/* CTA Banner */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(201,168,76,0.12), rgba(201,168,76,0.05))',
          border: '1px solid rgba(201,168,76,0.3)',
          borderRadius: 'var(--radius-lg)',
          padding: '40px 32px',
          textAlign: 'center',
        }}>
          <h2 style={{ color: 'var(--gold)', fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
            Ready for Your Transformation?
          </h2>
          <p style={{ color: 'var(--gray-light)', marginBottom: '24px', fontSize: '15px' }}>
            Book your appointment in seconds and let our experts take care of the rest.
          </p>
          <Link to="/user" className="btn btn-gold" style={{ fontSize: '15px', padding: '14px 36px' }}>
            ✦ Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}
