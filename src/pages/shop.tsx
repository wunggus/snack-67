import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import '../pages/giaodien/shop.css';

// --- CẤU HÌNH TÀI KHOẢN NGÂN HÀNG NHẬN TIỀN ---
const BANK_ID = "Techcombank"; 
const ACCOUNT_NO = "9849792006"; 
const ACCOUNT_NAME = "CHu Hồng Đức"; 

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  sku?: string;         
  current_stock: number; 
  discount?: number;     
  description?: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

// 🔥 1. Định nghĩa danh sách danh mục cố định
const CATEGORIES = ["Tất cả sản phẩm", "Đồ ăn", "Bánh kẹo", "Đồ uống", "Đồ khô"];

export default function Shop() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [sortOption, setSortOption] = useState<string>("popular");

  // 🔥 2. Thêm State lưu danh mục đang chọn
  const [selectedCategory, setSelectedCategory] = useState("Tất cả sản phẩm");

  // State cho thanh toán
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');

  // --- 1. Load User & Cart & Products ---
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/login", { replace: true });
      return;
    }
    setUser(JSON.parse(userData));
    
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
    
    const fetchProducts = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/products'); 
            if (res.ok) {
                const data = await res.json();
                const productList = data.products || [];
                setProducts(productList);
                setFilteredProducts(productList);
            } else {
                console.error("Lỗi tải sản phẩm");
            }
        } catch (error) {
            console.error("Lỗi kết nối:", error);
        } finally {
            setLoading(false);
        }
    };

    fetchProducts();
  }, [navigate]);

  // --- 2. Xử lý Lọc (Danh mục + Tìm kiếm) & Sắp xếp ---
  useEffect(() => {
    let result = [...products];

    // 🔥 3. Logic lọc theo Danh mục
    if (selectedCategory !== "Tất cả sản phẩm") {
        // Lọc những sản phẩm có category trùng với danh mục đang chọn
        result = result.filter(product => 
            product.category && product.category.toLowerCase() === selectedCategory.toLowerCase()
        );
    }

    // Lọc theo từ khóa tìm kiếm
    if (searchTerm.trim() !== "") {
      result = result.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sắp xếp
    switch (sortOption) {
      case "price-low":
        result.sort((a, b) => {
          const priceA = getDiscountedPrice(a.price, a.discount);
          const priceB = getDiscountedPrice(b.price, b.discount);
          return priceA - priceB;
        });
        break;
      case "price-high":
        result.sort((a, b) => {
          const priceA = getDiscountedPrice(a.price, a.discount);
          const priceB = getDiscountedPrice(b.price, b.discount);
          return priceB - priceA;
        });
        break;
      case "best-discount":
        result.sort((a, b) => (b.discount || 0) - (a.discount || 0));
        break;
      default: // popular
        break;
    }

    setFilteredProducts(result);
  }, [searchTerm, products, sortOption, selectedCategory]); // 🔥 Thêm selectedCategory vào dependency

  // --- 3. Lưu giỏ hàng mỗi khi thay đổi ---
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // --- 4. Các hàm Helper ---
  const getImageUrl = (imagePath: string | undefined | null) => {
    if (!imagePath || imagePath.trim() === "") {
        return "https://placehold.co/300x300?text=No+Image";
    }
    if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) {
        return imagePath;
    }
    return imagePath; 
  };

  const getDiscountedPrice = (price: number, discount?: number) => {
    if (!discount) return price;
    return price * (100 - discount) / 100;
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = getDiscountedPrice(item.product.price, item.product.discount);
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // --- 5. Logic Giỏ hàng & Thanh toán (Giữ nguyên) ---
  const addToCart = (product: Product) => {
    if (product.current_stock <= 0) {
        alert("Sản phẩm này đã hết hàng!");
        return;
    }
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        if (existingItem.quantity + 1 > product.current_stock) {
            alert(`Chỉ còn ${product.current_stock} sản phẩm trong kho!`);
            return prevCart;
        }
        return prevCart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      } else {
        return [...prevCart, { product, quantity: 1 }];
      }
    });
    setShowCart(true); 
  };

  const removeFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    const itemInCart = cart.find(item => item.product.id === productId);
    if(itemInCart && newQuantity > itemInCart.product.current_stock) {
        alert(`Kho chỉ còn ${itemInCart.product.current_stock} sản phẩm!`);
        return;
    }
    setCart(prevCart => prevCart.map(item => item.product.id === productId ? { ...item, quantity: newQuantity } : item));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
        alert("Giỏ hàng đang trống! Vui lòng chọn sản phẩm.");
        return;
    }
    const payload = {
        user_id: user.id || 0,
        total_amount: getCartTotal(),
        customer_name: user.username, 
        customer_phone: user.phone || "",
        customer_address: user.address || "", 
        items: cart.map(item => ({
            product_id: item.product.id,
            quantity: item.quantity,
            unit_price: getDiscountedPrice(item.product.price, item.product.discount)
        })),
        payment_method: paymentMethod
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        alert(`🎉 Đặt hàng thành công!\nMã đơn: ${data.order.order_number}\nCảm ơn bạn đã mua sắm!`);
        setCart([]);
        setShowPaymentModal(false);
        setShowCart(false);
      } else {
        alert('❌ Lỗi: ' + (data.error || data.message));
      }
    } catch (err) {
      console.error(err);
      alert('❌ Lỗi kết nối server!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    navigate("/login", { replace: true });
  };

  const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.jpg?amount=${getCartTotal()}&addInfo=THANHTOAN DON HANG&accountName=${ACCOUNT_NAME}`;

  if (!user) return <div className="loading">Đang tải...</div>;

  return (
    <div className="shop-container">
      {/* Header (Giữ nguyên) */}
      <header className="shop-header">
        <div className="header-content">
          <div className="shop-logo">
            <h1>🛒 Snack World</h1>
            <p>Thiên đường đồ ăn vặt</p>
          </div>
          <div className="search-bar">
            <input type="text" placeholder="Tìm kiếm sản phẩm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input"/>
            <button className="search-btn">🔍</button>
          </div>
          <div className="user-actions">
            <div className="user-info">
              <span>Xin chào, <strong>{user?.username}</strong></span>
              {user?.role === 'admin' && <span className="admin-badge">👑 Admin</span>}
            </div>
            <button className="cart-icon-btn" onClick={() => setShowCart(true)}>
              🛒 Giỏ hàng
              {getCartItemCount() > 0 && <span className="cart-badge">{getCartItemCount()}</span>}
            </button>
            <Link to="/about" className="about-btn">ℹ️ About Us</Link>
            <Link to="/profile" className="profile-btn">👤 Hồ sơ</Link>
            <button onClick={handleLogout} className="logout-btn">🚪 Đăng xuất</button>
          </div>
        </div>
      </header>

      {/* Mini Cart Sidebar (Giữ nguyên) */}
      {showCart && (
        <div className="mini-cart-overlay" onClick={() => setShowCart(false)}>
          <div className="mini-cart-sidebar" onClick={(e) => e.stopPropagation()}>
            <div className="mini-cart-header">
              <h3>🛒 Giỏ hàng của bạn</h3>
              <button className="close-cart-btn" onClick={() => setShowCart(false)}>✕</button>
            </div>
            <div className="mini-cart-content">
              {cart.length === 0 ? (
                <div className="empty-cart">
                  <p>Giỏ hàng của bạn đang trống</p>
                  <button className="continue-shopping-btn" onClick={() => setShowCart(false)}>Tiếp tục mua sắm</button>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    {cart.map(item => (
                      <div key={item.product.id} className="cart-item">
                        <div className="cart-item-image"><img src={getImageUrl(item.product.image)} alt={item.product.name} /></div>
                        <div className="cart-item-details">
                          <h4>{item.product.name}</h4>
                          <div className="cart-item-price">{getDiscountedPrice(item.product.price, item.product.discount).toLocaleString()}đ</div>
                          <div className="quantity-controls">
                            <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="quantity-btn">-</button>
                            <span className="quantity">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="quantity-btn">+</button>
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(item.product.id)} className="remove-item-btn">🗑️</button>
                      </div>
                    ))}
                  </div>
                  <div className="cart-total"><strong>Tổng cộng: {getCartTotal().toLocaleString()}đ</strong></div>
                  <div className="cart-actions">
                    <button className="checkout-btn" onClick={() => setShowPaymentModal(true)} disabled={cart.length === 0} style={cart.length === 0 ? {opacity: 0.5, cursor: 'not-allowed'} : {}}>Thanh toán</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="shop-main">
        {/* 🔥 4. Sidebar Danh Mục Động */}
        <aside className="shop-sidebar">
          <h3>📂 Danh mục</h3>
          <ul className="category-list">
            {CATEGORIES.map((cat) => (
                <li 
                    key={cat}
                    className={`category-item ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => {
                        setSelectedCategory(cat);
                        // Reset tìm kiếm khi đổi danh mục nếu muốn
                        // setSearchTerm(""); 
                    }}
                    style={{cursor: 'pointer'}} // Thêm con trỏ tay
                >
                    {cat}
                </li>
            ))}
          </ul>
        </aside>

        <section className="products-section">
          <div className="section-header">
            {/* Hiển thị tên danh mục đang chọn */}
            <h2>🛍️ {selectedCategory} ({filteredProducts.length})</h2>
            <div className="sort-options">
              <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                <option value="popular">Sắp xếp theo: Phổ biến</option>
                <option value="price-low">Giá thấp đến cao</option>
                <option value="price-high">Giá cao đến thấp</option>
                <option value="best-discount">Khuyến mãi tốt nhất</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-products"><div className="spinner"></div><p>Đang tải sản phẩm...</p></div>
          ) : (
            <>
              {searchTerm && filteredProducts.length > 0 && (
                <div className="search-results-info">
                  <p>Tìm thấy {filteredProducts.length} sản phẩm cho "{searchTerm}"</p>
                  <button onClick={() => setSearchTerm("")} className="clear-search-btn">Xóa tìm kiếm</button>
                </div>
              )}
              
              {/* Hiển thị thông báo nếu không có sản phẩm nào */}
              {filteredProducts.length === 0 ? (
                  <div style={{textAlign: 'center', padding: '50px', color: '#666'}}>
                      <p>🚫 Không tìm thấy sản phẩm nào trong danh mục này.</p>
                  </div>
              ) : (
                  <div className="products-grid">
                    {filteredProducts.map(product => (
                      <div key={product.id} className={`product-card ${product.current_stock === 0 ? 'out-of-stock' : ''}`}>
                        {product.current_stock === 0 && <div className="sold-out-badge">Hết hàng</div>}
                        {product.discount && product.discount > 0 && <div className="discount-badge">-{product.discount}%</div>}

                        <div className="product-image">
                          <img 
                            src={getImageUrl(product.image)} 
                            alt={product.name}
                            onError={(e) => { const target = e.target as HTMLImageElement; if (!target.src.includes('placehold.co')) { target.src = "https://placehold.co/300x300?text=Error"; } }}
                          />
                        </div>

                        <div className="product-info">
                          <h3 className="product-name">{product.name}</h3>
                          <p style={{fontSize: '12px', color: '#666', marginBottom: '5px'}}>
                            {product.current_stock > 0 ? `Còn hàng: ${product.current_stock}` : '❌ Tạm hết hàng'}
                          </p>
                          <div className="product-price"><span className="current-price">{product.price.toLocaleString()}đ</span></div>
                          <button 
                            onClick={() => addToCart(product)}
                            className="add-to-cart-btn"
                            disabled={product.current_stock === 0}
                            style={product.current_stock === 0 ? {backgroundColor: '#ccc', cursor: 'not-allowed'} : {}}
                          >
                            {product.current_stock === 0 ? 'Hết hàng' : '🛒 Thêm vào giỏ'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
              )}
            </>
          )}
        </section>
      </main>

      <section className="shop-banner">
        <div className="banner-content">
          <h2>🎉 Ưu đãi đặc biệt!</h2>
          <p>Giảm đến 50% cho tất cả sản phẩm snack mới</p>
          <button className="banner-cta">Mua ngay</button>
        </div>
      </section>
      
      <footer className="shop-footer">
        <div className="footer-content"><p>Snack World - Đồ ăn vặt chất lượng cao</p></div>
      </footer>

      {showPaymentModal && (
        <div className="mini-cart-overlay" style={{zIndex: 2000}}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '15px', width: '400px', textAlign: 'center', boxShadow: '0 5px 20px rgba(0,0,0,0.3)' }}>
            <h3>Thanh toán đơn hàng</h3>
            <p style={{fontSize: '1.5rem', fontWeight:'bold', color: '#e91e63', margin: '10px 0'}}>{getCartTotal().toLocaleString()}đ</p>
            <div style={{display:'flex', gap:'10px', justifyContent:'center', marginBottom:'20px'}}>
                <button onClick={() => setPaymentMethod('CASH')} style={{padding:'10px 20px', border: paymentMethod === 'CASH' ? '2px solid #2196f3' : '1px solid #ccc', background: paymentMethod === 'CASH' ? '#e3f2fd' : 'white', borderRadius:'8px', cursor:'pointer'}}>💵 Tiền mặt</button>
                <button onClick={() => setPaymentMethod('TRANSFER')} style={{padding:'10px 20px', border: paymentMethod === 'TRANSFER' ? '2px solid #2196f3' : '1px solid #ccc', background: paymentMethod === 'TRANSFER' ? '#e3f2fd' : 'white', borderRadius:'8px', cursor:'pointer'}}>📱 Chuyển khoản</button>
            </div>
            {paymentMethod === 'TRANSFER' && (
                <div style={{marginBottom:'20px'}}>
                    <img src={qrUrl} alt="QR Code" style={{width:'100%', borderRadius:'10px', border:'1px solid #eee'}} />
                    <p style={{fontSize:'12px', color:'#666', marginTop:'5px'}}>Mở App ngân hàng để quét mã</p>
                </div>
            )}
            <div style={{display:'flex', gap:'10px'}}>
                <button onClick={() => setShowPaymentModal(false)} style={{flex:1, padding:'12px', border:'1px solid #ddd', background:'white', borderRadius:'5px', cursor:'pointer'}}>Quay lại</button>
                <button onClick={handleCheckout} style={{flex:1, padding:'12px', border:'none', background:'#4caf50', color:'white', borderRadius:'5px', cursor:'pointer', fontWeight:'bold'}}>✅ Xác nhận đặt hàng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}