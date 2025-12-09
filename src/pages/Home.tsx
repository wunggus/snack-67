import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../pages/giaodien/home.css';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  discount?: number;
}

const Home: React.FC = () => {
  // 1. State lấy User từ LocalStorage
  const [user] = useState(() => {
    const userData = localStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  });

  // 2. State lưu danh sách sản phẩm lấy từ API
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // 3. Gọi API lấy dữ liệu thực khi trang vừa tải
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          // Backend trả về { products: [...] }
          setProducts(data.products || []);
        }
      } catch (error) {
        console.error("Lỗi tải sản phẩm trang chủ:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 4. Cấu hình danh mục và đếm số lượng dựa trên dữ liệu thật
  // Lưu ý: 'matcher' là tên danh mục bạn nhập trong trang Admin để so sánh
  const categories = [
    { id: 'all', name: "Tất cả sản phẩm", icon: "📦", matcher: 'all' },
    { id: 'snack-man', name: "Snack mặn", icon: "🥨", matcher: 'Snack mặn' },
    { id: 'banh-ngot', name: "Bánh ngọt", icon: "🍰", matcher: 'Bánh ngọt' },
    { id: 'keo', name: "Kẹo các loại", icon: "🍬", matcher: 'Kẹo' }, // Có thể dùng includes để tìm 'Kẹo'
    { id: 'do-uong', name: "Đồ uống", icon: "🥤", matcher: 'Đồ uống' },
    { id: 'trai-cay-say', name: "Trái cây sấy", icon: "🍎", matcher: 'Trái cây' },
    { id: 'do-an', name: "Đồ ăn", icon: "🥩", matcher: 'Thịt' }
  ];

  // 5. Logic lọc sản phẩm (Filter)
  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter(product => {
        // Tìm cấu hình của danh mục đang chọn
        const categoryConfig = categories.find(c => c.id === selectedCategory);
        if (!categoryConfig) return false;
        
        // So sánh tương đối (không phân biệt hoa thường)
        // Ví dụ: DB lưu "Bánh ngọt", matcher là "Bánh ngọt" => khớp
        return product.category?.toLowerCase().includes(categoryConfig.matcher.toLowerCase());
      });

  const getDiscountedPrice = (price: number, discount?: number) => {
    if (!discount) return price;
    return price * (100 - discount) / 100;
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <Link to="/" className="logo">
            🛒 Snack World
          </Link>

          <div className="header-actions">
            {user ? (
              <div className="user-menu">
                <span className="welcome-text">Xin chào, {user.username}!</span>
                <Link to="/shop" className="shop-btn">
                  🛍️ Cửa hàng
                </Link>
                {user.role === 'admin' && (
                   <Link to="/admin" className="shop-btn" style={{backgroundColor: '#ffc107', color: '#000', marginLeft:'10px'}}>
                      👑 Admin
                   </Link>
                )}
                <button onClick={handleLogout} className="logout-btn">
                  🚪 Đăng xuất
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="login-btn">
                  🔑 Đăng nhập
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="home-main-content">
        {/* Sidebar Categories bên trái */}
        <aside className="categories-sidebar">
          <h3>📂 Danh mục sản phẩm</h3>
          <div className="categories-list">
            {categories.map(category => {
              // Tính số lượng cho từng danh mục
              const count = category.id === 'all' 
                ? products.length 
                : products.filter(p => p.category?.toLowerCase().includes(category.matcher.toLowerCase())).length;

              return (
                <button
                  key={category.id}
                  className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <div className="category-info">
                    <span className="category-icon">{category.icon}</span>
                    <span className="category-name">{category.name}</span>
                  </div>
                  <span className="category-count">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Features Section trong sidebar */}
          <div className="sidebar-features">
            <h4>🎯 Ưu đãi đặc biệt</h4>
            <div className="feature">
              <span className="feature-icon">🚚</span>
              <span>Free ship đơn 100k</span>
            </div>
            <div className="feature">
              <span className="feature-icon">⚡</span>
              <span>Giao nhanh 24/7</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🔥</span>
              <span>Quà tặng hấp dẫn</span>
            </div>
          </div>
        </aside>

        {/* Main Content bên phải */}
        <main className="home-main">
          {/* Hero Banner */}
          <section className="hero-banner">
            <div className="hero-content">
              <h1>Snack World - Thiên đường đồ ăn vặt!</h1>
              <p>Hơn 100+ sản phẩm snack đa dạng, chất lượng</p>
              <Link to={user ? "/shop" : "/login"} className="cta-button">
                {user ? "Mua sắm ngay" : "Bắt đầu mua sắm"}
              </Link>
            </div>
            <div className="hero-image">
              <div className="hero-placeholder">
                🍕🍔🍟🌭🍿
              </div>
            </div>
          </section>

          {/* Products Section */}
          <section className="products-section">
            <div className="section-header">
              <h2>
                {selectedCategory === 'all'
                  ? '📦 Tất cả sản phẩm'
                  : `${categories.find(c => c.id === selectedCategory)?.icon} ${categories.find(c => c.id === selectedCategory)?.name}`
                }
              </h2>
              <span className="product-count">{filteredProducts.length} sản phẩm</span>
            </div>

            {loading ? (
                <div style={{textAlign: 'center', padding: '50px', fontSize: '18px'}}>
                    ⏳ Đang tải sản phẩm từ kho...
                </div>
            ) : (
                <div className="products-grid">
                {filteredProducts.map(product => (
                    <div key={product.id} className="product-card">
                    {product.discount && product.discount > 0 && (
                        <div className="discount-badge">-{product.discount}%</div>
                    )}
                    <div className="product-image">
                        <img 
                            src={product.image} 
                            alt={product.name} 
                            onError={(e) => (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300?text=No+Image'}
                        />
                    </div>
                    <div className="product-info">
                        <h3 className="product-name">{product.name}</h3>
                        <div className="product-price">
                        <span className="current-price">
                            {getDiscountedPrice(product.price, product.discount).toLocaleString()}đ
                        </span>
                        {product.discount && product.discount > 0 && (
                            <span className="original-price">{product.price.toLocaleString()}đ</span>
                        )}
                        </div>
                        <Link
                        to={user ? "/shop" : "/login"}
                        className="add-to-cart-btn"
                        >
                        🛒 Thêm vào giỏ
                        </Link>
                    </div>
                    </div>
                ))}
                </div>
            )}

            {!loading && filteredProducts.length === 0 && (
              <div className="no-products">
                <p>😔 Không có sản phẩm nào trong danh mục này</p>
              </div>
            )}
          </section>

          {/* Promotion Banner */}
          <section className="promotion-banner">
            <div className="promotion-content">
              <h2>ƯU ĐÃI ĐẶC BIỆT</h2>
              <h1>GIẢM ĐẾN 50%</h1>
              <p>Cho tất cả các sản phẩm snack mới</p>
              <Link to={user ? "/shop" : "/login"} className="promotion-btn">
                Mua ngay
              </Link>
            </div>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-content">
          <p>Snack World - Đồ ăn vặt chất lượng cao</p>
          <div className="footer-links">
            <Link to="/about">Về chúng tôi</Link>
            <Link to="/tos">Điều khoản</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;