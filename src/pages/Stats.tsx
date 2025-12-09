import React, { useState, useEffect } from 'react';
import '../pages/giaodien/stockin.css';
import './admin-styles.css';

export default function Stats() {
    const [subTab, setSubTab] = useState<'inventory' | 'customer'>('inventory');
    const [reportDate, setReportDate] = useState('');
    const [inventoryReport, setInventoryReport] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const getStatusInfo = (status: string) => {
        const statusMap: Record<string, { text: string; color: string; class: string }> = {
            'confirmed': { text: 'Đã xác nhận', color: '#10b981', class: 'status-confirmed' },
            'shipping': { text: 'Đang giao hàng', color: '#f59e0b', class: 'status-shipping' },
            'delivered': { text: 'Đã nhận hàng', color: '#3b82f6', class: 'status-delivered' },
            'cancelled': { text: 'Đã hủy', color: '#ef4444', class: 'status-cancelled' }
        };
        return statusMap[status] || { text: status, color: '#6b7280', class: 'status-pending' };
    };

    useEffect(() => {
        if (subTab === 'inventory') fetchInventory();
        if (subTab === 'customer') fetchUsers();
    }, [subTab, reportDate]);

    const fetchInventory = async () => {
        setLoading(true);
        let url = '/api/stats/inventory-report';
        if (reportDate) url += `?date=${reportDate}`;
        try {
            const res = await fetch(url);
            const data = await res.json();
            setInventoryReport(data.report || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchUsers = async () => {
        try {
            const res = await fetch('/auth/users');
            const data = await res.json();
            setUsers(data.users || []);
        } catch (err) { console.error(err); }
    };

    const handleUserChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const uid = e.target.value;
        setSelectedUser(uid);
        if (!uid) { setHistory([]); return; }
        
        setLoading(true);
        try {
            const res = await fetch(`/api/stats/customer-history?user_id=${uid}`);
            const data = await res.json();
            setHistory(data.history || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <div className="admin-container">
            <div className="admin-card">
                <div className="admin-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <h1 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>📊 Báo cáo & Thống kê</h1>
                    </div>
                </div>

                {/* Tabs */}
                <div className="admin-tabs">
                    <button 
                        className={`tab-button ${subTab === 'inventory' ? 'active' : ''}`}
                        onClick={() => setSubTab('inventory')}
                    >
                        📦 Tồn kho
                    </button>
                    <button 
                        className={`tab-button ${subTab === 'customer' ? 'active' : ''}`}
                        onClick={() => setSubTab('customer')}
                    >
                        👥 Khách hàng
                    </button>
                </div>

                {/* Inventory Content */}
                {subTab === 'inventory' && (
                    <div>
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '16px', 
                            marginBottom: '24px',
                            background: '#f8fafc',
                            padding: '16px',
                            borderRadius: '8px'
                        }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>
                                    Tính tồn kho đến ngày:
                                </label>
                                <input 
                                    type="date" 
                                    value={reportDate} 
                                    onChange={(e) => setReportDate(e.target.value)}
                                    className="admin-input"
                                    style={{ width: '200px' }}
                                />
                            </div>
                            <button 
                                onClick={() => setReportDate('')}
                                className="admin-btn admin-btn-outline"
                                style={{ alignSelf: 'flex-end' }}
                            >
                                🔄 Hiện tại
                            </button>
                        </div>

                        {loading ? (
                            <div className="loading-spinner"></div>
                        ) : (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>SKU</th>
                                        <th>Tên sản phẩm</th>
                                        <th style={{ textAlign: 'right' }}>Tổng Nhập</th>
                                        <th style={{ textAlign: 'right' }}>Tổng Bán</th>
                                        <th style={{ textAlign: 'right' }}>Tồn kho</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inventoryReport.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="empty-state">
                                                <div className="empty-state-icon">📊</div>
                                                <p>Không có dữ liệu tồn kho</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        inventoryReport.map((item, idx) => (
                                            <tr key={idx}>
                                                <td style={{ fontWeight: '500', color: '#475569' }}>
                                                    {item.sku || '-'}
                                                </td>
                                                <td style={{ fontWeight: '600' }}>{item.name}</td>
                                                <td style={{ textAlign: 'right', color: '#10b981', fontWeight: '600' }}>
                                                    +{item.total_in}
                                                </td>
                                                <td style={{ textAlign: 'right', color: '#ef4444', fontWeight: '600' }}>
                                                    -{item.total_out}
                                                </td>
                                                <td style={{ 
                                                    textAlign: 'right', 
                                                    fontWeight: '700', 
                                                    fontSize: '1.05em',
                                                    color: item.stock <= 5 ? '#ef4444' : '#1e293b'
                                                }}>
                                                    {item.stock}
                                                    {item.stock <= 5 && (
                                                        <span style={{
                                                            marginLeft: '8px',
                                                            fontSize: '12px',
                                                            color: '#ef4444'
                                                        }}>
                                                            ⚠️ Cần nhập hàng
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Customer Content */}
                {subTab === 'customer' && (
                    <div>
                        <div style={{ 
                            marginBottom: '24px',
                            background: '#f8fafc',
                            padding: '16px',
                            borderRadius: '8px'
                        }}>
                            <label style={{ 
                                display: 'block', 
                                marginBottom: '8px', 
                                fontWeight: '600', 
                                color: '#475569' 
                            }}>
                                Chọn khách hàng:
                            </label>
                            <select 
                                value={selectedUser} 
                                onChange={handleUserChange}
                                className="admin-select"
                                style={{ width: '100%', maxWidth: '400px' }}
                            >
                                <option value="">-- Chọn khách hàng --</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>
                                        {u.username} ({u.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {loading ? (
                            <div className="loading-spinner"></div>
                        ) : selectedUser && (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Mã đơn</th>
                                        <th>Ngày mua</th>
                                        <th>Sản phẩm</th>
                                        <th style={{ textAlign: 'right' }}>Tổng tiền</th>
                                        <th>Trạng thái</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="empty-state">
                                                <div className="empty-state-icon">📦</div>
                                                <p>Khách hàng chưa có đơn hàng nào</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        history.map((h, idx) => {
                                            const statusInfo = getStatusInfo(h.status);
                                            return (
                                                <tr key={idx}>
                                                    <td style={{ fontWeight: '600', color: '#3b82f6' }}>
                                                        #{h.order_number}
                                                    </td>
                                                    <td style={{ color: '#64748b' }}>{h.date}</td>
                                                    <td style={{ 
                                                        maxWidth: '300px',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis'
                                                    }}>
                                                        {h.items}
                                                    </td>
                                                    <td style={{ 
                                                        textAlign: 'right', 
                                                        fontWeight: '700', 
                                                        color: '#ec4899'
                                                    }}>
                                                        {h.total.toLocaleString()}đ
                                                    </td>
                                                    <td>
                                                        <span className={`status-badge ${statusInfo.class}`}>
                                                            {statusInfo.text}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}