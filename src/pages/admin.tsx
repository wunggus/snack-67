import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../pages/giaodien/admin.css";
import Stats from './Stats'; // Import component Thống kê

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  created_at?: string;
}

interface UserProfile {
  fullname: string;
  phone: string;
  address: string;
  gender: string;
}

interface UserDetails {
  user: User;
  profile: UserProfile;
  orderCount: number;
  totalSpent: number;
}

export default function Admin() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null);
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  
  // State quản lý Tab
  const [activeTab, setActiveTab] = useState<'users' | 'stats'>('users');
  
  const fetchedRef = useRef(false);

  // 1. Kiểm tra quyền Admin
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      navigate("/login", { replace: true });
      return;
    }
    
    const user = JSON.parse(stored);
    if (user.role !== "admin") {
      navigate("/", { replace: true });
      return;
    }
    
    if (!fetchedRef.current) {
      fetchUsers();
      fetchedRef.current = true;
    }
  }, [navigate]);

  // 2. Hàm lấy danh sách User
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/auth/users`);
      if (res.status === 401) {
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const list: User[] = Array.isArray(data) ? data : data.users ?? [];
      setUsers(list);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Lỗi khi tải dữ liệu";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // 3. Xem chi tiết User
  const viewUserDetails = async (userId: number) => {
    try {
      const userRes = await fetch(`/auth/users/${userId}`);
      if (!userRes.ok) return alert("Không tải được user");
      const userData = await userRes.json();

      const profileRes = await fetch(`/api/users/${userId}/profile`);
      const profileData = profileRes.ok ? await profileRes.json() : {};

      const ordersRes = await fetch(`/api/users/${userId}/orders`);
      let orderCount = 0;
      let totalSpent = 0;
      
      if (ordersRes.ok) {
        const orderData = await ordersRes.json();
        const orders = orderData.orders || [];
        orderCount = orders.length;
        totalSpent = orders.reduce((sum: number, o: any) => sum + (o.total_amount || 0), 0);
      }

      const userDetails: UserDetails = {
        user: userData,
        profile: {
          fullname: profileData.fullname || "Chưa cập nhật",
          phone: profileData.phone || "Chưa cập nhật",
          address: profileData.address || "Chưa cập nhật",
          gender: profileData.gender || "other"
        },
        orderCount,
        totalSpent
      };

      setSelectedUser(userDetails);
      setShowUserModal(true);
    } catch (err) {
      alert("Lỗi khi tải thông tin");
    }
  };

  // 4. Xóa User
  const deleteUser = async (userId: number, username: string, role: string) => {
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (username === currentUser.username) return alert("Không thể xóa chính mình!");
    if (role === 'admin') return alert("Không thể xóa admin!");

    if (!window.confirm(`Xóa user ${username}? Dữ liệu liên quan sẽ bị xóa hoặc ẩn.`)) return;

    try {
      const res = await fetch(`/auth/users/${userId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        alert("Đã xóa thành công");
        fetchUsers();
      } else {
        alert("Lỗi khi xóa");
      }
    } catch (err) {
      alert("Lỗi kết nối");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  // Tính toán thống kê nhanh cho Header (Hiển thị khi ở tab Stats)
  const statsSummary = {
    totalUsers: users.length,
    activeUsers: users.filter(u => u.role === 'user').length,
    adminUsers: users.filter(u => u.role === 'admin').length,
    newUsersToday: users.filter(u => {
      const today = new Date().toDateString();
      const userDate = u.created_at ? new Date(u.created_at).toDateString() : '';
      return userDate === today;
    }).length
  };

  if (loading) return <div className="loading">⏳ Đang tải dữ liệu...</div>;
  if (error) return <div className="error-container"><p>Lỗi: {error}</p><button onClick={fetchUsers}>Thử lại</button></div>;

  return (
    <div className="admin-container">
      {/* HEADER */}
      <div className="admin-header">
        <div className="admin-title">
          <h1>👑 Quản trị hệ thống</h1>
          <p>Xin chào, {currentUser?.username}</p>
        </div>
        <div className="admin-actions">
          <button onClick={handleLogout} className="btn btn-danger">🚪 Đăng xuất</button>
        </div>
      </div>

      {/* THANH TAB & NÚT ĐIỀU HƯỚNG */}
      <div className="admin-tabs" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{display: 'flex', gap: '10px'}}>
            <button 
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              👥 Quản lý Users ({users.length})
            </button>
            <button 
              className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
              onClick={() => setActiveTab('stats')}
            >
              📊 Thống kê
            </button>
        </div>

        <div className="quick-actions" style={{ display: 'flex', gap: '10px' }}>
             <button onClick={() => navigate('/stockin')} className="btn btn-secondary">
               📥 Nhập kho
             </button>
             <button onClick={() => navigate('/admin/products')} className="btn btn-warning">
               📦 Quản lý Sản phẩm
             </button>
             <button onClick={() => navigate('/admin/orders')} className="btn btn-success">
               📋 Quản lý Đơn hàng
             </button>
        </div>
      </div>

      {/* NỘI DUNG TAB */}
      <div className="tab-content" style={{ marginTop: '20px' }}>
        
        {/* --- TAB THỐNG KÊ --- */}
        {activeTab === 'stats' && (
            <div>
                {/* Thống kê nhanh */}
                <div className="stats-grid" style={{marginBottom: '20px'}}>
                    <div className="stat-card">
                        <div className="stat-icon">👥</div>
                        <div className="stat-info"><h3>Tổng users</h3><span>{statsSummary.totalUsers}</span></div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">🟢</div>
                        <div className="stat-info"><h3>Khách hàng</h3><span>{statsSummary.activeUsers}</span></div>
                    </div>
                    
                </div>
                
                {/* Component Stats Chi tiết */}
                <Stats />
            </div>
        )}

        {/* --- TAB QUẢN LÝ USERS --- */}
        {activeTab === 'users' && (
          <div className="admin-table-container">
            <div className="table-header">
                <h2>Danh sách người dùng</h2>
                <button onClick={fetchUsers} className="btn btn-primary">🔄 Làm mới</button>
            </div>
            
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>Ngày tạo</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>
                        <strong>{u.username}</strong>
                        {u.role === 'admin' && <span className="admin-badge">👑</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge ${u.role}`}>
                        {u.role === 'admin' ? 'Quản trị' : 'Khách hàng'}
                      </span>
                    </td>
                    <td>{u.created_at ? new Date(u.created_at).toLocaleDateString('vi-VN') : '-'}</td>
                    <td>
                      <div className="action-buttons">
                        <button onClick={() => viewUserDetails(u.id)} className="btn btn-info btn-sm">👁️</button>
                        <button 
                            onClick={() => deleteUser(u.id, u.username, u.role)} 
                            className="btn btn-danger btn-sm"
                            disabled={u.role === 'admin'}
                        >
                            🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL CHI TIẾT USER */}
      {showUserModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>📋 Chi tiết: {selectedUser.user.username}</h2>
              <button className="modal-close" onClick={() => setShowUserModal(false)}>✕</button>
            </div>
            
            <div className="user-details">
                {/* Thông tin cơ bản */}
                <div className="detail-section">
                    <h3>👤 Tài khoản</h3>
                    <p><strong>Email:</strong> {selectedUser.user.email}</p>
                    <p><strong>Role:</strong> {selectedUser.user.role}</p>
                </div>
                {/* Thông tin Profile */}
                <div className="detail-section">
                    <h3>📝 Cá nhân</h3>
                    <p><strong>Họ tên:</strong> {selectedUser.profile.fullname}</p>
                    <p><strong>SĐT:</strong> {selectedUser.profile.phone}</p>
                    <p><strong>Địa chỉ:</strong> {selectedUser.profile.address}</p>
                </div>
                {/* Thông tin mua hàng */}
                <div className="detail-section">
                    <h3>🛒 Mua sắm</h3>
                    <p><strong>Số đơn:</strong> {selectedUser.orderCount}</p>
                    <p><strong>Tổng chi:</strong> {selectedUser.totalSpent.toLocaleString()}đ</p>
                </div>
            </div>

            <div className="modal-actions">
              <button onClick={() => setShowUserModal(false)} className="btn btn-secondary">Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}