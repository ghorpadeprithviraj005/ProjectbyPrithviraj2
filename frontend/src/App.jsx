// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OwnerRoute, UserRoute } from './components/ProtectedRoute';
import Navbar       from './components/Navbar';
import LoginPage    from './pages/LoginPage';
import UserPage     from './pages/UserPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminPage    from './pages/AdminPage';
import StaffPage    from './pages/StaffPage';
import GalleryPage  from './pages/GalleryPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/staff"   element={<StaffPage />} />
          <Route path="/gallery" element={<GalleryPage />} />

          {/* User (authenticated) */}
          <Route path="/user" element={
            <UserRoute><UserPage /></UserRoute>
          } />
          <Route path="/my-bookings" element={
            <UserRoute><MyBookingsPage /></UserRoute>
          } />

          {/* Owner/Admin */}
          <Route path="/admin" element={
            <OwnerRoute><AdminPage /></OwnerRoute>
          } />

          {/* Fallback */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
