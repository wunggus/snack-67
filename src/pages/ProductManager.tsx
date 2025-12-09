import React, { useState, useEffect } from 'react';
import './giaodien/stockin.css';
import './admin-styles.css';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  category: string;
  description: string;
  image: string;
  current_stock: number;
}

export default function ProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    price: 0,
    description: '',
    image: '',
    initial_stock: 0
  });

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) { console.error(err); } 
    finally { setIsLoading(false); }
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setFormData({ 
      name: '', 
      sku: '', 
      category: '', 
      price: 0, 
      description: '', 
      image: '', 
      initial_stock: 0 
    });
    setShowModal(true);
  };

  const handleOpenEdit = (product: Product) => {
    setIsEditing(true);
    setCurrentId(product.id);
    setFormData({
      name: product.name,
      sku: product.sku || '',
      category: product.category || '',
      price: product.price,
      description: product.description || '',
      image: product.image || '',
      initial_stock: 0
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      name: formData.name,
      sku: formData.sku,
      category: formData.category,
      price: formData.price,
      description: formData.description,
      image: formData.image,
      initial_stock: formData.initial_stock
    };

    const url = isEditing ? `/api/products/${currentId}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert(isEditing ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
        setShowModal(false);
        fetchProducts();
      } else {
        const errData = await res.json();
        alert("❌ Lỗi: " + (errData.error || errData.message));
      }
    } catch (error) {
      console.error(error);
      alert("❌ Lỗi kết nối server");
    }
  };

  const handleDelete = async (id: number) => {
    if(!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if(res.ok) fetchProducts();
      else alert("❌ Không thể xóa (có thể do đã có đơn hàng)");
    } catch (err) { console.error(err); }
  };

  const getImageUrl = (url: string) => {
    if(!url || url.trim() === "") return "https://placehold.co/100x100/3b82f6/ffffff?text=No+Image";
    return url;
  };

  return (
    <div className="admin-container">
      <div className="admin-card">
        <div className="admin-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button 
              className="admin-btn admin-btn-secondary"
              onClick={() => navigate('/admin')}
            >
              ← Quay lại Dashboard
            </button>
            <h1 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>🛍️ Quản lý Sản phẩm</h1>
          </div>
          <button 
            className="admin-btn admin-btn-primary"
            onClick={handleOpenAdd}
          >
            ➕ Thêm sản phẩm
          </button>
        </div>

        {isLoading ? (
          <div className="loading-spinner"></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>Hình ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>SKU</th>
                  <th style={{ textAlign: 'right' }}>Giá bán</th>
                  <th>Danh mục</th>
                  <th style={{ textAlign: 'right' }}>Tồn kho</th>
                  <th style={{ textAlign: 'center' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      <div className="empty-state-icon">📦</div>
                      <p>Chưa có sản phẩm nào</p>
                      <button 
                        className="admin-btn admin-btn-primary"
                        onClick={handleOpenAdd}
                        style={{ marginTop: '16px' }}
                      >
                        Thêm sản phẩm đầu tiên
                      </button>
                    </td>
                  </tr>
                ) : (
                  products.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div style={{
                          width: '60px',
                          height: '60px',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <img 
                            src={getImageUrl(p.image)} 
                            alt={p.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://placehold.co/60x60/3b82f6/ffffff?text=Error";
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>{p.name}</div>
                        {p.description && (
                          <div style={{
                            fontSize: '12px',
                            color: '#64748b',
                            maxWidth: '200px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {p.description}
                          </div>
                        )}
                      </td>
                      <td>
                        <code style={{
                          background: '#f1f5f9',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          color: '#475569'
                        }}>
                          {p.sku || 'N/A'}
                        </code>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: '700', color: '#1e293b' }}>
                        {p.price.toLocaleString()}đ
                      </td>
                      <td>
                        <span style={{
                          background: '#e2e8f0',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          color: '#475569'
                        }}>
                          {p.category || 'Chưa phân loại'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span style={{
                          fontWeight: p.current_stock <= 5 ? '700' : '500',
                          color: p.current_stock <= 5 ? '#ef4444' : '#10b981'
                        }}>
                          {p.current_stock}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button 
                            className="admin-btn admin-btn-warning admin-btn-sm"
                            onClick={() => handleOpenEdit(p)}
                          >
                            ✏️ Sửa
                          </button>
                          <button 
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            onClick={() => handleDelete(p.id)}
                          >
                            🗑️ Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '24px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--border)'
            }}>
              <h2 style={{ margin: 0, color: '#1e293b' }}>
                {isEditing ? '✏️ Cập nhật sản phẩm' : '➕ Thêm sản phẩm mới'}
              </h2>
              <button 
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  padding: '4px'
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '24px',
                marginBottom: '24px'
              }}>
                {/* Left Column */}
                <div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px', 
                      fontWeight: '600',
                      color: '#475569'
                    }}>
                      Tên sản phẩm *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="admin-input"
                      placeholder="Nhập tên sản phẩm"
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px', 
                      fontWeight: '600',
                      color: '#475569'
                    }}>
                      SKU (Mã sản phẩm)
                    </label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={e => setFormData({...formData, sku: e.target.value})}
                      className="admin-input"
                      placeholder="VD: SP-001"
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px', 
                      fontWeight: '600',
                      color: '#475569'
                    }}>
                      Danh mục
                    </label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={e => setFormData({...formData, category: e.target.value})}
                      className="admin-input"
                      placeholder="VD: Điện tử, Thời trang..."
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px', 
                      fontWeight: '600',
                      color: '#475569'
                    }}>
                      Giá bán (VNĐ) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.price}
                      onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                      className="admin-input"
                      placeholder="0"
                    />
                  </div>

                  {!isEditing && (
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ 
                        display: 'block', 
                        marginBottom: '8px', 
                        fontWeight: '600',
                        color: '#475569'
                      }}>
                        Tồn kho ban đầu
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.initial_stock}
                        onChange={e => setFormData({...formData, initial_stock: parseInt(e.target.value) || 0})}
                        className="admin-input"
                        placeholder="0"
                      />
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px', 
                      fontWeight: '600',
                      color: '#475569'
                    }}>
                      Link hình ảnh (URL)
                    </label>
                    <input
                      type="text"
                      value={formData.image}
                      onChange={e => setFormData({...formData, image: e.target.value})}
                      className="admin-input"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div style={{ 
                    marginBottom: '16px',
                    border: '2px dashed var(--border)',
                    borderRadius: '8px',
                    padding: '16px',
                    minHeight: '150px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f8fafc'
                  }}>
                    {formData.image ? (
                      <img 
                        src={formData.image} 
                        alt="Preview"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '140px',
                          borderRadius: '6px'
                        }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://placehold.co/200x140/3b82f6/ffffff?text=Invalid+URL";
                        }}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>📷</div>
                        <p style={{ margin: 0 }}>Preview hình ảnh</p>
                        <small>Nhập URL để xem trước</small>
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '8px', 
                      fontWeight: '600',
                      color: '#475569'
                    }}>
                      Mô tả sản phẩm
                    </label>
                    <textarea
                      rows={4}
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      className="admin-input"
                      placeholder="Mô tả chi tiết về sản phẩm..."
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'flex-end', 
                gap: '12px',
                paddingTop: '24px',
                borderTop: '1px solid var(--border)'
              }}>
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                >
                  {isEditing ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}