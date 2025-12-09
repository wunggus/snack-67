import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './admin-styles.css';

interface OrderItem {
    product_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
}

interface Payment {
    method: string;
    amount: number;
    date: string;
    status: string;
}

interface Order {
    id: number;
    order_number: string;
    customer_name: string;
    total_amount: number;
    status: string;
    created_at: string;
    items: OrderItem[];
    payments: Payment[];
}

export default function OrderList() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders');
            if (res.ok) {
                const data = await res.json();
                if (data.orders && Array.isArray(data.orders)) {
                    setOrders(data.orders);
                } else {
                    setOrders([]);
                }
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.error("Lỗi kết nối:", error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const handleOrderStatusChange = async (orderId: number, newStatus: string) => {
        try {
            const res = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            } else {
                alert("Lỗi cập nhật trạng thái đơn hàng");
            }
        } catch (error) {
            alert("Lỗi kết nối server");
        }
    };

    const handlePaymentStatusChange = async (orderId: number, newStatus: string) => {
        try {
            const res = await fetch(`/api/orders/${orderId}/payment-status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if (res.ok) {
                setOrders(prev => prev.map(o => {
                    if (o.id === orderId) {
                        const updatedPayments = o.payments && o.payments.length > 0
                            ? [{ ...o.payments[0], status: newStatus }]
                            : [{ method: 'UNKNOWN', amount: 0, date: '', status: newStatus }];
                        return { ...o, payments: updatedPayments };
                    }
                    return o;
                }));
            } else {
                alert(`Lỗi cập nhật: ${data.error || 'Lỗi không xác định'}`);
            }
        } catch (error) {
            console.error(error);
            alert("Lỗi kết nối server");
        }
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
                            ← Dashboard
                        </button>
                        <h1 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>📋 Quản lý Đơn hàng</h1>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-spinner"></div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn</th>
                                    <th>Khách hàng</th>
                                    <th>Ngày tạo</th>
                                    <th style={{ textAlign: 'right' }}>Tổng tiền</th>
                                    <th>Trạng thái Đơn</th>
                                    <th>Thanh toán</th>
                                    <th style={{ textAlign: 'center' }}>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {!orders || orders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="empty-state">
                                            <div className="empty-state-icon">📦</div>
                                            <p>Chưa có đơn hàng nào</p>
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order, index) => {
                                        const paymentStatus = order.payments?.[0]?.status || 'PENDING';
                                        
                                        return (
                                            <tr key={order.id}>
                                                <td style={{ fontWeight: '600', color: '#3b82f6' }}>
                                                    #{order.order_number}
                                                </td>
                                                <td>{order.customer_name}</td>
                                                <td style={{ color: '#64748b', fontSize: '13px' }}>
                                                    {new Date(order.created_at).toLocaleDateString('vi-VN')}
                                                </td>
                                                <td style={{ 
                                                    textAlign: 'right', 
                                                    fontWeight: '700', 
                                                    color: '#dc2626'
                                                }}>
                                                    {order.total_amount ? order.total_amount.toLocaleString() : 0}đ
                                                </td>
                                                
                                                {/* Order Status Select */}
                                                <td>
                                                    <select
                                                        value={order.status}
                                                        onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                                                        className="admin-select"
                                                        style={{
                                                            minWidth: '140px',
                                                            fontWeight: '600'
                                                        }}
                                                    >
                                                        <option value="confirmed">Đặt thành công</option>
                                                        <option value="shipping">Đang giao</option>
                                                        <option value="delivered">Đã nhận</option>
                                                        <option value="cancelled">Đã hủy</option>
                                                    </select>
                                                </td>

                                                {/* Payment Status Select */}
                                                <td>
                                                    <select
                                                        value={paymentStatus}
                                                        onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                                                        className="admin-select"
                                                        style={{
                                                            minWidth: '120px',
                                                            fontWeight: '600'
                                                        }}
                                                    >
                                                        <option value="PENDING">⏳ Chưa TT</option>
                                                        <option value="COMPLETED">💰 Đã TT</option>
                                                    </select>
                                                </td>

                                                <td style={{ textAlign: 'center' }}>
                                                    <button
                                                        className="admin-btn admin-btn-info admin-btn-sm"
                                                        onClick={() => setSelectedOrder(order)}
                                                        title="Xem chi tiết đơn"
                                                    >
                                                        👁️ Chi tiết
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginBottom: '24px',
                            paddingBottom: '16px',
                            borderBottom: '1px solid var(--border)'
                        }}>
                            <h2 style={{ margin: 0, color: '#1e293b' }}>
                                Chi tiết đơn hàng: <span style={{ color: '#3b82f6' }}>#{selectedOrder.order_number}</span>
                            </h2>
                            <button 
                                onClick={() => setSelectedOrder(null)}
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

                        {/* Order Summary */}
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: '1fr 1fr', 
                            gap: '24px',
                            marginBottom: '24px',
                            background: '#f8fafc',
                            padding: '20px',
                            borderRadius: '8px'
                        }}>
                            <div>
                                <div style={{ marginBottom: '12px' }}>
                                    <div style={{ 
                                        fontSize: '12px', 
                                        color: '#64748b', 
                                        marginBottom: '4px',
                                        textTransform: 'uppercase',
                                        fontWeight: '600',
                                        letterSpacing: '0.5px'
                                    }}>
                                        Khách hàng
                                    </div>
                                    <div style={{ fontSize: '16px', fontWeight: '600' }}>
                                        {selectedOrder.customer_name}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ 
                                        fontSize: '12px', 
                                        color: '#64748b', 
                                        marginBottom: '4px',
                                        textTransform: 'uppercase',
                                        fontWeight: '600',
                                        letterSpacing: '0.5px'
                                    }}>
                                        Ngày tạo
                                    </div>
                                    <div style={{ fontSize: '14px', color: '#475569' }}>
                                        {new Date(selectedOrder.created_at).toLocaleString('vi-VN')}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div style={{ marginBottom: '12px' }}>
                                    <div style={{ 
                                        fontSize: '12px', 
                                        color: '#64748b', 
                                        marginBottom: '4px',
                                        textTransform: 'uppercase',
                                        fontWeight: '600',
                                        letterSpacing: '0.5px'
                                    }}>
                                        Trạng thái
                                    </div>
                                    <span className={`status-badge status-${selectedOrder.status}`}>
                                        {selectedOrder.status === 'confirmed' && 'Đặt thành công'}
                                        {selectedOrder.status === 'shipping' && 'Đang giao'}
                                        {selectedOrder.status === 'delivered' && 'Đã nhận'}
                                        {selectedOrder.status === 'cancelled' && 'Đã hủy'}
                                    </span>
                                </div>
                                <div>
                                    <div style={{ 
                                        fontSize: '12px', 
                                        color: '#64748b', 
                                        marginBottom: '4px',
                                        textTransform: 'uppercase',
                                        fontWeight: '600',
                                        letterSpacing: '0.5px'
                                    }}>
                                        Thanh toán
                                    </div>
                                    <span className={`status-badge ${selectedOrder.payments?.[0]?.status === 'COMPLETED' ? 'status-completed' : 'status-pending'}`}>
                                        {selectedOrder.payments?.[0]?.status === 'COMPLETED' ? '💰 Đã TT' : '⏳ Chưa TT'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Order Items */}
                        <h3 style={{ 
                            fontSize: '16px', 
                            color: '#475569', 
                            marginBottom: '16px',
                            paddingBottom: '8px',
                            borderBottom: '1px solid var(--border)'
                        }}>
                            Sản phẩm
                        </h3>
                        
                        <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Sản phẩm</th>
                                        <th style={{ textAlign: 'center' }}>SL</th>
                                        <th style={{ textAlign: 'right' }}>Đơn giá</th>
                                        <th style={{ textAlign: 'right' }}>Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedOrder.items && selectedOrder.items.map((item, index) => (
                                        <tr key={index}>
                                            <td>{item.product_name}</td>
                                            <td style={{ textAlign: 'center' }}>x{item.quantity}</td>
                                            <td style={{ textAlign: 'right' }}>{item.unit_price.toLocaleString()}đ</td>
                                            <td style={{ textAlign: 'right', fontWeight: '600' }}>
                                                {item.total_price.toLocaleString()}đ
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Total Amount */}
                        <div style={{ 
                            textAlign: 'right', 
                            marginTop: '16px',
                            borderTop: '2px solid var(--border)',
                            paddingTop: '16px'
                        }}>
                            <div style={{ 
                                fontSize: '18px', 
                                fontWeight: '700', 
                                color: '#dc2626'
                            }}>
                                Tổng cộng: {selectedOrder.total_amount.toLocaleString()}đ
                            </div>
                        </div>
                        
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'flex-end', 
                            gap: '12px',
                            marginTop: '24px',
                            paddingTop: '16px',
                            borderTop: '1px solid var(--border)'
                        }}>
                            <button 
                                className="admin-btn admin-btn-secondary"
                                onClick={() => setSelectedOrder(null)}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}