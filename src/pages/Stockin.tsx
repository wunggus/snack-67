import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './giaodien/stockin.css';

const API = ""; 

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  current_stock: number;
  image?: string;
}

interface StockInItem {
  product_id: number;
  product_name: string;
  product_image?: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
}

interface StockInRecord {
  id: number;
  supplier: string;
  note: string;
  total_quantity: number;
  created_at: string;
  items: StockInItem[];
}

export default function StockIn() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [stockIns, setStockIns] = useState<StockInRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string>('');
  
  // Form state
  const [formData, setFormData] = useState({
    supplier: '',
    note: ''
  });
  
  const [items, setItems] = useState<StockInItem[]>([]);
  const [isNewProductMode, setIsNewProductMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newItem, setNewItem] = useState({
    product_id: 0,
    product_name: '', 
    sku: '',          
    category: '',    
    quantity: 1,
    unit_cost: 0
  });

  // Check admin role
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/login", { replace: true });
      return;
    }
    
    const user = JSON.parse(userData);
    if (user.role !== "admin") {
      navigate("/", { replace: true });
      return;
    }
    
    fetchProducts();
    fetchStockIns();
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`/api/products`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      } else {
        setError('Không thể tải danh sách sản phẩm');
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setError('Lỗi kết nối khi tải sản phẩm');
    }
  };

  const fetchStockIns = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/stock-in`);
      if (res.ok) {
        const data = await res.json();
        setStockIns(data.stock_ins || []);
      } else {
        setError('Không thể tải lịch sử nhập kho');
      }
    } catch (error) {
      console.error("Error fetching stock ins:", error);
      setError('Lỗi kết nối khi tải lịch sử nhập kho');
    } finally {
      setLoading(false);
    }
  };
  // Hàm xử lý khi gõ vào ô tìm kiếm
  const handleProductSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    // Tìm sản phẩm khớp tên hoặc SKU
    const foundProduct = products.find(p => 
      p.name.toLowerCase() === value.toLowerCase() || 
      (p.sku && p.sku.toLowerCase() === value.toLowerCase())
    );

    if (foundProduct) {
      setSelectedProduct(foundProduct);
      setNewItem({
        ...newItem,
        product_id: foundProduct.id,
        unit_cost: foundProduct.price // Tự điền giá
      });
    } else {
      setSelectedProduct(null);
    }
  };

  const handleAddItem = () => {
    
    if (newItem.quantity <= 0 || newItem.unit_cost < 0) {
        alert("Số lượng và giá không hợp lệ");
        return;
    }
    let itemToAdd: any;
    if (isNewProductMode) {
        // --- CHẾ ĐỘ NHẬP MỚI ---
        if (!newItem.product_name.trim()) {
            alert("Vui lòng nhập tên sản phẩm mới");
            return;
        }
        itemToAdd = {
            product_id: 0, // 0 đánh dấu là mới
            product_name: newItem.product_name,
            sku: newItem.sku,           // Gửi thêm SKU
            category: newItem.category, // Gửi thêm Category
            quantity: newItem.quantity,
            unit_cost: newItem.unit_cost,
            total_cost: newItem.quantity * newItem.unit_cost
        };
    } else {
        // --- CHẾ ĐỘ CHỌN CŨ ---
        if (!selectedProduct) {
            alert("Vui lòng chọn sản phẩm");
            return;
        }
        // Logic tìm xem sản phẩm đã có trong list chờ chưa (giữ nguyên logic cũ)
        const existingItemIndex = items.findIndex(item => item.product_id === selectedProduct.id);
        if (existingItemIndex >= 0) {
             const updatedItems = [...items];
             updatedItems[existingItemIndex].quantity += newItem.quantity;
             updatedItems[existingItemIndex].total_cost += (newItem.quantity * newItem.unit_cost);
             setItems(updatedItems);
             resetForm();
             return;
        }

        itemToAdd = {
            product_id: selectedProduct.id,
            product_name: selectedProduct.name,
            product_image: selectedProduct.image,
            quantity: newItem.quantity,
            unit_cost: newItem.unit_cost,
            total_cost: newItem.quantity * newItem.unit_cost
        };
    }


    setItems([...items, itemToAdd]);
    resetForm();
};

const resetForm = () => {
    setSelectedProduct(null);
    setSearchTerm('');
    setNewItem({
        product_id: 0,
        product_name: '',
        sku: '',
        category: '',
        quantity: 1,
        unit_cost: 0
    });
   
};
  const removeItem = (productId: number) => {
    setItems(items.filter(item => item.product_id !== productId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      alert("Vui lòng thêm ít nhất một sản phẩm");
      return;
    }

    if (!formData.supplier.trim()) {
      alert("Vui lòng nhập tên nhà cung cấp");
      return;
    }

    try {
      const res = await fetch(`/api/stock-in`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          supplier: formData.supplier,
          note: formData.note,
          items: items.map(item => ({
            product_id: item.product_id,
            product_name: item.product_name,
            sku: (item as any).sku,
            category: (item as any).category,
            quantity: item.quantity,
            unit_cost: item.unit_cost
          }))
        }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Nhập kho thành công!");
        setShowForm(false);
        setFormData({ supplier: '', note: '' });
        setItems([]);
        setError('');
        fetchStockIns();
        fetchProducts(); // Refresh product stock
      } else {
        alert(`Lỗi: ${data.error || 'Không thể nhập kho'}`);
      }
    } catch (error) {
      console.error("Error creating stock in:", error);
      alert("Lỗi kết nối khi nhập kho");
    }
  };

  const getTotalQuantity = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotalCost = () => {
    return items.reduce((sum, item) => sum + item.total_cost, 0);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('vi-VN');
    } catch {
      return dateString;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (loading) {
    return <div className="loading">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="stockin-container">
      {/* Header */}
      <div className="stockin-header">
        <div className="header-title">
          <h1>📦 Quản lý Nhập kho</h1>
          <p>Theo dõi và quản lý hàng nhập kho</p>
        </div>
        <div className="header-actions">
          <div className="user-info">
            <strong>{user?.username}</strong> (Admin)
          </div>
          <button 
            onClick={() => navigate('/admin')}
            className="btn btn-secondary"
          >
            👥 Quản lý User
          </button>
          <button onClick={handleLogout} className="btn btn-danger">
            🚪 Đăng xuất
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          ❌ {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      {/* Main Content */}
      <div className="stockin-main">
        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>Tổng sản phẩm</h3>
              <span className="stat-number">{products.length}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <h3>Lần nhập kho</h3>
              <span className="stat-number">{stockIns.length}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔄</div>
            <div className="stat-info">
              <h3>Sản phẩm cần nhập</h3>
              <span className="stat-number">
                {products.filter(p => p.current_stock < 10).length}
              </span>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="action-bar">
          <button 
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? '❌ Hủy' : '➕ Nhập kho mới'}
          </button>
          <button 
            onClick={() => {
              fetchStockIns();
              fetchProducts();
            }}
            className="btn btn-secondary"
          >
            🔄 Làm mới
          </button>
        </div>

        {/* Stock In Form */}
        {showForm && (
          <div className="stockin-form">
            <h3>📝 Phiếu nhập kho mới</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nhà cung cấp *</label>
                  <input
                    type="text"
                    value={formData.supplier}
                    onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                    placeholder="Nhập tên nhà cung cấp..."
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Ghi chú</label>
                  <input
                    type="text"
                    value={formData.note}
                    onChange={(e) => setFormData({...formData, note: e.target.value})}
                    placeholder="Ghi chú (nếu có)..."
                  />
                </div>
              </div>

         
              <div className="add-item-form">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
                  <h4>➕ Thêm hàng vào phiếu</h4>
                  
                  
                  <button 
                    type="button"
                    className={`btn ${isNewProductMode ? 'btn-warning' : 'btn-info'}`}
                    onClick={() => {
                      setIsNewProductMode(!isNewProductMode);              
                      setSearchTerm('');
                      setSelectedProduct(null);
                      setNewItem({
                          product_id: 0,
                          product_name: '',
                          sku: '',
                          category: '',
                          quantity: 1,
                          unit_cost: 0
                      });
                    }}
                  >
                    {isNewProductMode ? '🔄 Quay lại tìm kiếm' : '✨ Nhập sản phẩm mới chưa có'}
                  </button>
                </div>

                <div className="form-row">
                  {/* CỘT 1: THÔNG TIN SẢN PHẨM */}
                  <div style={{flex: 2, marginRight: '15px'}}>
                    {!isNewProductMode ? (
                      // --- CHẾ ĐỘ 1: TÌM SẢN PHẨM CŨ ---
                      <div className="form-group">
                        <label>🔍 Tìm sản phẩm có sẵn</label>
                        <input 
                          type="text" 
                          list="product-suggestions" 
                          value={searchTerm}
                          onChange={handleProductSearch}
                          placeholder="Gõ tên hoặc SKU..."
                          className={selectedProduct ? "valid-input" : ""}
                          style={{
                              borderColor: selectedProduct ? '#28a745' : '#ccc',
                              borderWidth: selectedProduct ? '2px' : '1px'
                          }}
                        />
                        <datalist id="product-suggestions">
                          {products.map(p => (
                            <option key={p.id} value={p.name}>{p.sku ? `(SKU: ${p.sku})` : ''} - Tồn: {p.current_stock}</option>
                          ))}
                        </datalist>
                        {selectedProduct && <small style={{color:'green', display:'block', marginTop:'5px'}}>✅ Đã chọn: {selectedProduct.name}</small>}
                        
                        {/* Hiện ảnh xem trước nếu có */}
                        {selectedProduct && selectedProduct.image && (
                           <div style={{marginTop: '10px'}}>
                              <img src={selectedProduct.image} alt="Preview" style={{width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px'}} />
                           </div>
                        )}
                      </div>
                    ) : (
                      // --- CHẾ ĐỘ 2: NHẬP SẢN PHẨM MỚI ---
                      <>
                        <div className="form-group">
                          <label>Tên sản phẩm mới *</label>
                          <input 
                            type="text"
                            value={newItem.product_name}
                            onChange={(e) => setNewItem({...newItem, product_name: e.target.value})}
                            placeholder="VD: Bánh mì"
                          />
                        </div>
                        <div className="form-row">
                          <div className="form-group">
                            <label>Mã SKU (Tùy chọn)</label>
                            <input 
                              type="text"
                              value={newItem.sku}
                              onChange={(e) => setNewItem({...newItem, sku: e.target.value})}
                              placeholder="VD: AT-001"
                            />
                          </div>
                          <div className="form-group">
                            <label>Danh mục</label>
                            <input 
                              type="text"
                              value={newItem.category}
                              onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                              placeholder="VD: Đồ ăn"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                
                  <div style={{flex: 1}}>
                    <div className="form-group">
                      <label>Số lượng *</label>
                      <input
                        type="number" min="1"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Giá nhập *</label>
                      <input
                        type="number" min="0" step="1000"
                        value={newItem.unit_cost}
                        onChange={(e) => setNewItem({...newItem, unit_cost: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                    <div className="form-group">
                      <label>&nbsp;</label>
                      <button 
                        type="button" 
                        onClick={handleAddItem}
                        className="btn btn-success"
                        style={{width: '100%'}}
                      >
                        ➕ Thêm vào phiếu
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items List */}
              {items.length > 0 && (
                <div className="items-list">
                  <h4>📋 Danh sách sản phẩm nhập ({items.length} sản phẩm)</h4>
                  <div className="items-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Hình ảnh</th>
                          <th>Sản phẩm</th>
                          <th>Số lượng</th>
                          <th>Giá nhập</th>
                          <th>Thành tiền</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item, index) => (
                          <tr key={index}>
                            <td>
                              {item.product_image ? (
                                <img 
                                src={item.product_image} 
                                alt={item.product_name} 
                                className="product-thumb" 
                                />
                              ) : (
                              <span>🚫</span>
                              )}</td>
                            <td>{item.product_name}</td>
                            <td>{item.quantity}</td>
                            <td>{item.unit_cost.toLocaleString()}đ</td>
                            <td>{item.total_cost.toLocaleString()}đ</td>
                            <td>
                              <button 
                                type="button"
                                onClick={() => removeItem(item.product_id)}
                                className="btn btn-danger btn-sm"
                              >
                                🗑️
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={2}><strong>Tổng cộng:</strong></td>
                          <td><strong>{getTotalQuantity()} sản phẩm</strong></td>
                          <td><strong>{getTotalCost().toLocaleString()}đ</strong></td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={items.length === 0}
                >
                  💾 Lưu phiếu nhập kho
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Stock In History */}
        <div className="stockin-history">
          <h3>📜 Lịch sử nhập kho</h3>
          {stockIns.length === 0 ? (
            <div className="empty-state">
              <p>📭 Chưa có lần nhập kho nào</p>
              <p className="empty-hint">Hãy tạo phiếu nhập kho đầu tiên!</p>
            </div>
          ) : (
            <div className="history-list">
              {stockIns.map(stockIn => (
                <div key={stockIn.id} className="stockin-card">
                  <div className="card-header">
                    <div className="card-title">
                      <h4>Nhà cung cấp: {stockIn.supplier}</h4>
                      <span className="stockin-date">{formatDate(stockIn.created_at)}</span>
                    </div>
                    <div className="card-stats">
                      <span className="quantity-badge">
                        {stockIn.total_quantity} sản phẩm
                      </span>
                    </div>
                  </div>
                  {stockIn.note && (
                    <div className="card-note">
                      <strong>Ghi chú:</strong> {stockIn.note}
                    </div>
                  )}
                  <div className="card-items">
                    <h5>Chi tiết sản phẩm:</h5>
                    <div className="items-grid">
                      {stockIn.items.map((item, index) => (
                        <div key={index} className="item-chip">
                          <span className="item-name">{item.product_name}</span>
                          <span className="item-quantity">x{item.quantity}</span>
                          <span className="item-cost">{item.unit_cost.toLocaleString()}đ</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}