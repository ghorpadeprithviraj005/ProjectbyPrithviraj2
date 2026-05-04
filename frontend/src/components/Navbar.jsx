// src/components/Navbar.jsx
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BRAND_LOGO_SRC = '/@fs/C:/Users/PRITHVIRAJ/.cursor/projects/c-Users-PRITHVIRAJ-Downloads-royal-edge-v2-1-with-gallery-royal-edge-upgraded/assets/c__Users_PRITHVIRAJ_AppData_Roaming_Cursor_User_workspaceStorage_dc93458ab67a09ced59c38da9f6124e1_images_ChatGPT_Image_May_4__2026__06_21_59_PM-2650c734-88d5-4636-bbf4-811c09a497e6.png';
const BRAND_LOGO_FALLBACK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23e8c97a"/><stop offset="100%" stop-color="%23c9a84c"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="%230d0d0d"/><circle cx="60" cy="60" r="58" fill="none" stroke="url(%23g)" stroke-width="3"/><text x="60" y="72" text-anchor="middle" font-family="Segoe UI, Arial" font-size="42" font-weight="700" fill="url(%23g)">RE</text></svg>';

export default function Navbar() {
  const { user, logout, isOwner } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const active = (path) => location.pathname === path ? 'active' : '';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={isOwner ? '/admin' : '/user'} className="navbar-brand">
          <img
            src={BRAND_LOGO_SRC}
            alt="Royal Edge logo"
            className="navbar-brand-logo"
            onError={(e) => { e.currentTarget.src = BRAND_LOGO_FALLBACK; }}
          />
          <span className="navbar-brand-text">ROYAL <span>EDGE</span></span>
        </Link>

        <ul className="navbar-links">
          {!user ? (
            <>
              <li><Link to="/login"   className={active('/login')}>Login</Link></li>
              <li><Link to="/user"    className={active('/user')}>Book Now</Link></li>
              <li><Link to="/gallery" className={active('/gallery')}>Gallery</Link></li>
              <li><Link to="/staff"   className={active('/staff')}>Our Team</Link></li>
            </>
          ) : isOwner ? (
            <>
              <li><Link to="/admin"   className={active('/admin')}>Dashboard</Link></li>
              <li><Link to="/gallery" className={active('/gallery')}>Gallery</Link></li>
              <li><Link to="/staff"   className={active('/staff')}>Team</Link></li>
              <li>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li style={{ color: 'var(--gray-light)', fontSize: '13px' }}>
                Hi, {user.name}
              </li>
              <li><Link to="/user"        className={active('/user')}>Book</Link></li>
              <li><Link to="/my-bookings" className={active('/my-bookings')}>My Bookings</Link></li>
              <li><Link to="/gallery"     className={active('/gallery')}>Gallery</Link></li>
              <li><Link to="/staff"       className={active('/staff')}>Team</Link></li>
              <li>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
