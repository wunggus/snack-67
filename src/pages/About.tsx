import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css';

export default function About() {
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
        <h1 style={{marginBottom: 10}}>About Us</h1>
        <p style={{color: 'var(--muted)', lineHeight: 1.7}}>
         Snack World là chuỗi nhà hàng thức ăn nhanh trực thuộc tập đoàn Cùi Bắp – một trong năm tập đoàn lớn nhất PTIT.
         Trong suốt thời gian qua, Snack World đã nỗ lực không ngừng để cung cấp cho khách hàng các dịch vụ chu đáo, ân cần
          và không ngừng nghiên cứu để phát triển nền văn hóa ẩm thực tốt cho sức khoẻ. Hơn nữa, để đảm bảo vệ sinh, an toàn 
          thực phẩm và bảo vệ môi trường.
        </p>
      </div>

      {/* Added information section */}
      <div style={{
        maxWidth: 900,
        margin: '40px auto 0 auto',
        background: 'var(--surface)',
        padding: 30,
        borderRadius: 12,
        boxShadow: '0 8px 30px rgba(16,24,40,0.06)'
      }}>
        <h3 style={{marginBottom: 20, color: 'var(--primary)'}}>Thông tin liên hệ</h3>
        <div style={{color: 'var(--muted)', lineHeight: 1.8}}>
          <p><strong>VIETNAM SNACK WORLD CO.LTD</strong></p>
          <p><strong>Địa chỉ:</strong> 501, A2<br/>
          Cơ sở Hà Đông.</p>
          <p><strong>Tel:</strong> 06767676767</p>
          <p><strong>Email:</strong> sonack@gmail.com</p>
        </div>
      </div>
      
    </div>
  );
}