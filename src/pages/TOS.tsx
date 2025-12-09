import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css';

export default function TermsOfService() {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    navigate('/login');
  };

  return (
    <div className="container" style={{padding: '30px 20px'}}>
      <header style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
        <Link to="/" className="logo" style={{textDecoration: 'none', color: 'var(--primary)', fontWeight: 800}}>🛒 Snack World</Link>
        <div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
          {user ? (
            <>
              <Link to="/profile" className="profile-btn">👤 {user.username}</Link>
              <button onClick={handleLogout} className="logout-btn">🚪 Đăng xuất</button>
            </>
          ) : (
            <Link to="/login" className="profile-btn">🔑 Đăng nhập</Link>
          )}
        </div>
      </header>

      <div style={{maxWidth: 900, margin: '0 auto', background: 'var(--surface)', padding: 30, borderRadius: 12, boxShadow: '0 8px 30px rgba(16,24,40,0.06)'}}>
        <h1 style={{marginBottom: 20}}>Điều Khoản Dịch Vụ</h1>
      
        <div style={{color: 'var(--muted)', lineHeight: 1.7}}>
          <h3 style={{color: 'var(--primary)', marginBottom: 15}}>1. Chấp nhận điều khoản</h3>
          <p style={{marginBottom: 20}}>
            Bạn phải ăn snack.
          </p>
        </div>
      </div>
    </div>
  );
}