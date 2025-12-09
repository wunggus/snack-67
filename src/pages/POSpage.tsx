import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  current_stock: number;
}

interface CartItem extends Product {
  cartQuantity: number;
}

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const BANK_ID = "MB"; // Ví dụ: MB, VCB, ACB, TPB...
  const ACCOUNT_NO = "0987654321"; // Số tài khoản của bạn
  const ACCOUNT_NAME = "NGUYEN VAN A"; // Tên chủ tài khoản

  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data.products || []));
  }, []);

  // Thêm vào giỏ
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item
        );
      }
      return [...prev, { ...product, cartQuantity: 1 }];
    });
  };

  // Xóa khỏi giỏ
  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // Tăng/Giảm số lượng
  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.cartQuantity + delta;
        return newQty > 0 ? { ...item, cartQuantity: newQty } : item;
      }
      return item;
    }));
  };

  // Tính tổng tiền
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.cartQuantity), 0);

  // Xử lý thanh toán
  const handlePayment = async () => {
    // 1. Kiểm tra giỏ hàng
    if (cart.length === 0) {
        alert("Giỏ hàng đang trống!");
        return;
    }

    // 2. Chuẩn bị dữ liệu để gửi lên Server
    const payload = {
        user_id: 1, // ID của nhân viên bán hàng (tạm thời để cứng là 1 hoặc lấy từ localStorage nếu có login)
        total_amount: totalAmount,
        customer_name: "Khách lẻ", // Có thể mở rộng form nhập tên khách sau
        customer_phone: "",
        customer_address: "",
        items: cart.map(item => ({
            product_id: item.id,
            quantity: item.cartQuantity,
            unit_price: item.price // Backend cần giá để lưu vào lịch sử
        }))
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload) // Gửi cục dữ liệu payload vừa tạo
      });
      
      const data = await res.json();
      
      if (res.ok) {
        // Backend trả về order_number, hiển thị cho đẹp
        alert(`🎉 Thanh toán thành công!\nMã đơn: ${data.order.order_number}\nTổng tiền: ${data.order.total_amount.toLocaleString()}đ`);
        
        setCart([]); // Xóa giỏ hàng
        setShowPaymentModal(false); // Đóng modal
      } else {
        // Hiển thị lỗi từ backend (ví dụ: Hết hàng)
        alert('❌ Lỗi: ' + (data.error || data.message));
      }
    } catch (err) {
      console.error(err);
      alert('❌ Lỗi kết nối server (Kiểm tra xem backend đã chạy chưa?)');
    }
  };

  // Link tạo mã QR VietQR động (Miễn phí)
  const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.jpg?amount=${totalAmount}&addInfo=THANHTOAN DON HANG&accountName=${ACCOUNT_NAME}`;

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
      
      {/* CỘT TRÁI: DANH SÁCH SẢN PHẨM */}
      <div style={{ flex: 2, padding: '20px', backgroundColor: '#f4f6f8', overflowY: 'auto' }}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
             <h2>🍔 Chọn món</h2>
             <button onClick={() => navigate('/admin')} style={{padding:'10px', cursor:'pointer'}}>Quản lý SP</button>
        </div>
       
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
          {products.map(p => (
            <div 
              key={p.id} 
              onClick={() => addToCart(p)}
              style={{ 
                background: 'white', padding: '15px', borderRadius: '10px', 
                cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                transition: 'transform 0.1s'
              }}
              className="product-card"
            >
              <div style={{fontWeight: 'bold', marginBottom:'5px'}}>{p.name}</div>
              <div style={{color: '#e91e63', fontWeight: 'bold'}}>{p.price.toLocaleString()}đ</div>
              <div style={{fontSize:'12px', color:'#666'}}>Kho: {p.current_stock}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CỘT PHẢI: GIỎ HÀNG & THANH TOÁN */}
      <div style={{ flex: 1, padding: '20px', backgroundColor: 'white', borderLeft: '1px solid #ddd', display: 'flex', flexDirection: 'column' }}>
        <h2>🧾 Hóa đơn</h2>
        
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {cart.length === 0 ? <p style={{color:'#999', textAlign:'center'}}>Chưa có món nào</p> : (
            cart.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom:'1px dashed #eee', paddingBottom:'10px' }}>
                <div>
                  <div style={{fontWeight:'bold'}}>{item.name}</div>
                  <div style={{fontSize:'13px', color:'#666'}}>{item.price.toLocaleString()} x {item.cartQuantity}</div>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                   <button onClick={() => updateQuantity(item.id, -1)} style={btnSmall}>-</button>
                   <span>{item.cartQuantity}</span>
                   <button onClick={() => updateQuantity(item.id, 1)} style={btnSmall}>+</button>
                   <button onClick={() => removeFromCart(item.id)} style={{...btnSmall, color:'red', borderColor:'red'}}>x</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ borderTop: '2px solid #333', paddingTop: '15px', marginTop: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '20px' }}>
            <span>Tổng cộng:</span>
            <span style={{ color: '#e91e63' }}>{totalAmount.toLocaleString()}đ</span>
          </div>
          
          <button 
            disabled={cart.length === 0}
            onClick={() => setShowPaymentModal(true)}
            style={{ 
              width: '100%', padding: '15px', background: '#2196f3', color: 'white', 
              border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold',
              cursor: cart.length === 0 ? 'not-allowed' : 'pointer', opacity: cart.length === 0 ? 0.5 : 1
            }}
          >
            💰 Thanh Toán Ngay
          </button>
        </div>
      </div>

      {/* MODAL THANH TOÁN */}
      {showPaymentModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '15px', width: '400px', textAlign: 'center' }}>
            <h3>Chọn phương thức thanh toán</h3>
            <p style={{fontSize: '1.5rem', fontWeight:'bold', color: '#e91e63'}}>{totalAmount.toLocaleString()}đ</p>
            
            <div style={{display:'flex', gap:'10px', justifyContent:'center', marginBottom:'20px'}}>
                <button 
                    onClick={() => setPaymentMethod('CASH')}
                    style={{padding:'10px 20px', border: paymentMethod === 'CASH' ? '2px solid #2196f3' : '1px solid #ccc', background: paymentMethod === 'CASH' ? '#e3f2fd' : 'white', borderRadius:'8px', cursor:'pointer'}}
                >
                    💵 Tiền mặt
                </button>
                <button 
                     onClick={() => setPaymentMethod('TRANSFER')}
                     style={{padding:'10px 20px', border: paymentMethod === 'TRANSFER' ? '2px solid #2196f3' : '1px solid #ccc', background: paymentMethod === 'TRANSFER' ? '#e3f2fd' : 'white', borderRadius:'8px', cursor:'pointer'}}
                >
                    📱 Chuyển khoản
                </button>
            </div>

            {paymentMethod === 'TRANSFER' && (
                <div style={{marginBottom:'20px'}}>
                    <img src={qrUrl} alt="QR Code" style={{width:'100%', borderRadius:'10px', border:'1px solid #eee'}} />
                    <p style={{fontSize:'12px', color:'#666'}}>Quét mã bằng app Ngân hàng bất kỳ</p>
                </div>
            )}

            <div style={{display:'flex', gap:'10px'}}>
                <button onClick={() => setShowPaymentModal(false)} style={{flex:1, padding:'10px', border:'1px solid #ddd', background:'white', borderRadius:'5px', cursor:'pointer'}}>Hủy</button>
                <button onClick={handlePayment} style={{flex:1, padding:'10px', border:'none', background:'#4caf50', color:'white', borderRadius:'5px', cursor:'pointer', fontWeight:'bold'}}>
                    ✅ Xác nhận Đã Thu Tiền
                </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

const btnSmall = {
    width: '25px', height: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid #ccc', background: 'white', borderRadius: '4px', cursor: 'pointer'
};