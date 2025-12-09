import { useState, useEffect, ChangeEvent, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../giaodien/profile.css";

interface UserProfile {
  fullname: string;
  phone: string;
  address: string;
  gender: string;
}

interface User {
    id: number;
    username: string;
    role: string;
    email?: string;
}

interface OrderItem {
    product_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    image: string;
}
  
interface MyOrder {
    id: number;
    order_number: string;
    total_amount: number;
    status: string;
    payment_status: string;
    created_at: string;
    items: OrderItem[];
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile>({
    fullname: "",
    phone: "",
    address: "",
    gender: "other",
  });
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<MyOrder[]>([]); // State lưu đơn hàng
  
  const [editing, setEditing] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string>("");
  
  const navigate = useNavigate();
  const fetchedRef = useRef(false);

  // Helper xử lý ảnh (Tránh lỗi src="")
  const getImageUrl = (imagePath: string | null | undefined) => {
    if (!imagePath || imagePath.trim() === "") {
        return "https://placehold.co/100x100?text=No+Img";
    }
    if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) {
        return imagePath;
    }
    return imagePath;
  };

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/login", { replace: true });
      return;
    }
    
    try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        
        // 👇 QUAN TRỌNG: Chỉ gọi API khi có ID hợp lệ
        if (!fetchedRef.current && parsedUser && parsedUser.id) {
          // Gọi song song cả 2 API
          Promise.all([
              fetchProfile(parsedUser.id),
              fetchUserOrders(parsedUser.id)
          ]).finally(() => setLoading(false));
          
          fetchedRef.current = true;
        } else if (!parsedUser.id) {
            console.error("User ID không tồn tại trong localStorage");
            setLoading(false);
        }
    } catch (e) {
        console.error("Lỗi parse user:", e);
        navigate("/login");
    }
  }, [navigate]);

  const fetchProfile = async (userId: number) => {
    try {
      const res = await fetch(`/api/users/${userId}/profile`);
      if (res.ok) {
          const data = await res.json();
          setProfile({
            fullname: data.fullname || "",
            phone: data.phone || "",
            address: data.address || "",
            gender: data.gender || "other",
          });
      }
    } catch (error) {
      console.error("Lỗi tải profile:", error);
    }
  };

  const fetchUserOrders = async (userId: number) => {
    try {
        const res = await fetch(`/api/users/${userId}/orders`);
        if (res.ok) {
            const data = await res.json();
            setOrders(data.orders || []);
        }
    } catch (error) {
        console.error("Lỗi tải đơn hàng:", error);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user || !user.id) return;

    try {
      setSaving(true);
      setStatusMessage("");

      const res = await fetch(`/api/users/${user.id}/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lỗi lưu thông tin");

      setStatusMessage("✅ Đã cập nhật hồ sơ thành công!");
      setEditing(false);
      
    } catch (error) {
      console.error(error);
      setStatusMessage("❌ Lỗi kết nối server");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setStatusMessage("");
    if(user && user.id) fetchProfile(user.id);
  };

  const getStatusBadge = (status: string) => {
    const styles: any = { padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' };
    switch (status) {
        case 'confirmed': return <span style={{...styles, background:'#e3f2fd', color:'#1565c0'}}>✅ Thành công</span>;
        case 'shipping': return <span style={{...styles, background:'#fff3e0', color:'#ef6c00'}}>🚚 Đang giao</span>;
        case 'delivered': return <span style={{...styles, background:'#e8f5e9', color:'#2e7d32'}}>🎁 Đã nhận</span>;
        case 'cancelled': return <span style={{...styles, background:'#ffebee', color:'#c62828'}}>❌ Đã hủy</span>;
        default: return <span style={{...styles, background:'#eee', color:'#333'}}>{status}</span>;
    }
  };

  if (loading) return <div className="loading-profile"><div className="spinner"></div><p>Đang tải dữ liệu...</p></div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <Link to="/shop" className="back-button">← Cửa hàng</Link>
        <h1>👤 Hồ Sơ Cá Nhân</h1>
        <div className="user-welcome">
          {user && <span>Xin chào, <strong>{user.username}</strong>!</span>}
        </div>
      </div>

      <div className="profile-content" style={{display:'flex', gap:'20px', flexWrap:'wrap'}}>
        
        {/* CỘT TRÁI: FORM THÔNG TIN */}
        <div className="profile-card" style={{flex: 1, minWidth: '350px'}}>
          <div className="card-header">
            <h2>📝 Thông Tin</h2>
            {!editing && <button onClick={() => setEditing(true)} className="edit-btn">✏️ Sửa</button>}
          </div>

          <div className="profile-form">
            <div className="form-group">
              <label>Họ và tên</label>
              <input type="text" name="fullname" value={profile.fullname} onChange={handleChange} disabled={!editing} placeholder="Họ tên" />
            </div>
            <div className="form-group">
              <label>Số điện thoại</label>
              <input type="tel" name="phone" value={profile.phone} onChange={handleChange} disabled={!editing} placeholder="SĐT" />
            </div>
            <div className="form-group">
              <label>Địa chỉ</label>
              <textarea name="address" value={profile.address} onChange={handleChange} disabled={!editing} rows={3} placeholder="Địa chỉ" />
            </div>
            <div className="form-group">
              <label>Giới tính</label>
              <select name="gender" value={profile.gender} onChange={handleChange} disabled={!editing}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>

            {statusMessage && <div className={`status-message ${statusMessage.includes('✅') ? 'success' : 'error'}`}>{statusMessage}</div>}

            {editing && (
              <div className="action-buttons">
                <button onClick={handleSave} disabled={saving} className="save-btn">{saving ? '⏳...' : '💾 Lưu'}</button>
                <button onClick={handleCancel} disabled={saving} className="cancel-btn">↩️ Hủy</button>
              </div>
            )}
          </div>
        </div>

        {/* CỘT PHẢI: LỊCH SỬ ĐƠN HÀNG */}
        <div className="profile-card" style={{flex: 2, minWidth: '400px'}}>
            <div className="card-header">
                <h2>📦 Lịch sử mua hàng ({orders.length})</h2>
            </div>
            
            <div className="orders-list" style={{marginTop:'15px', maxHeight:'600px', overflowY:'auto'}}>
                {orders.length === 0 ? (
                    <p style={{textAlign:'center', color:'#888', padding:'20px'}}>Chưa có đơn hàng nào.</p>
                ) : (
                    orders.map(order => (
                        <div key={order.id} style={{border:'1px solid #eee', borderRadius:'8px', padding:'15px', marginBottom:'15px', background:'#f9f9f9'}}>
                            <div style={{display:'flex', justifyContent:'space-between', marginBottom:'10px', borderBottom:'1px dashed #ddd', paddingBottom:'8px'}}>
                                <div>
                                    <strong style={{color:'#2196f3'}}>#{order.order_number}</strong>
                                    <span style={{fontSize:'12px', color:'#666', marginLeft:'10px'}}>{order.created_at}</span>
                                </div>
                                <div>{getStatusBadge(order.status)}</div>
                            </div>
                            
                            {/* List món */}
                            <div style={{marginBottom:'10px'}}>
                                {order.items.map((item, idx) => (
                                    <div key={idx} style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px'}}>
                                        <img 
                                            src={getImageUrl(item.image)} 
                                            alt="" 
                                            style={{width:'40px', height:'40px', objectFit:'cover', borderRadius:'4px', border:'1px solid #eee'}} 
                                            onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/40x40?text=NoImg"; }}
                                        />
                                        <div style={{flex:1, fontSize:'14px'}}>
                                            <div>{item.product_name}</div>
                                            <div style={{fontSize:'12px', color:'#666'}}>x{item.quantity}</div>
                                        </div>
                                        <div style={{fontWeight:'bold', fontSize:'14px'}}>{item.total_price.toLocaleString()}đ</div>
                                    </div>
                                ))}
                            </div>

                            <div style={{textAlign:'right', fontSize:'15px'}}>
                                Tổng tiền: <strong style={{color:'#e91e63'}}>{order.total_amount.toLocaleString()}đ</strong>
                                <span style={{marginLeft:'10px', fontSize:'12px', padding:'2px 5px', background: order.payment_status === 'COMPLETED' ? '#e8f5e9' : '#fff3e0', color: order.payment_status === 'COMPLETED' ? 'green' : 'orange', borderRadius:'4px'}}>
                                    {order.payment_status === 'COMPLETED' ? 'Đã thanh toán' : 'Chờ xác nhận'}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

      </div>
    </div>
  );
}