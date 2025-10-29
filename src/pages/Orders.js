import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, LogOut } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Orders({ user, logout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo')).token;
      const { data } = await axios.get(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setOrders(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar pedidos:', error);
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo')).token;
      await axios.put(`${API_URL}/orders/${orderId}/status`, 
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setSuccess('Estado actualizado exitosamente');
      fetchOrders();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error al actualizar estado:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pendiente':
        return 'badge-secondary';
      case 'Procesando':
        return 'badge-warning';
      case 'Enviado':
        return 'badge-info';
      case 'Entregado':
        return 'badge-success';
      case 'Cancelado':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  };

  if (loading) {
    return <div className="loading">Cargando pedidos...</div>;
  }

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">🛍️ Admin</div>
          <div className="sidebar-subtitle">Panel de Control</div>
        </div>

        <nav className="sidebar-nav">
          <Link to="/" className="nav-link">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/products" className="nav-link">
            <Package size={20} />
            <span>Productos</span>
          </Link>
          <Link to="/orders" className="nav-link active">
            <ShoppingCart size={20} />
            <span>Pedidos</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>Administrador</div>
            <div style={{ fontSize: '14px', fontWeight: '600', marginTop: '5px' }}>{user.name}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Pedidos</h1>
            <p className="page-subtitle">Gestiona todos los pedidos de la tienda</p>
          </div>
        </div>

        {success && <div className="success">{success}</div>}

        {orders.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">📦</div>
              <p>No hay pedidos registrados</p>
            </div>
          </div>
        ) : (
          orders.map(order => (
            <div key={order._id} className="card" style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                paddingBottom: '15px',
                borderBottom: '2px solid #ecf0f1'
              }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>
                    Pedido #{order._id.slice(-8)}
                  </h3>
                  <p style={{ color: '#7f8c8d', fontSize: '14px' }}>
                    {new Date(order.createdAt).toLocaleDateString('es-CO', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3498db' }}>
                    ${order.totalAmount.toLocaleString()}
                  </div>
                  <span className={`badge ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
                {/* Order Items */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>
                    Productos
                  </h4>
                  <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                    {order.items.map((item, index) => (
                      <div key={index} style={{
                        display: 'flex',
                        gap: '15px',
                        marginBottom: index < order.items.length - 1 ? '15px' : '0',
                        paddingBottom: index < order.items.length - 1 ? '15px' : '0',
                        borderBottom: index < order.items.length - 1 ? '1px solid #dee2e6' : 'none'
                      }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: '60px',
                            height: '60px',
                            objectFit: 'cover',
                            borderRadius: '8px'
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '600', marginBottom: '5px' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: '14px', color: '#666' }}>
                            ${item.price.toLocaleString()} × {item.quantity}
                          </div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#3498db' }}>
                            Total: ${(item.price * item.quantity).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Customer & Shipping Info */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>
                    Información del Cliente
                  </h4>
                  <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '3px' }}>
                        Cliente
                      </div>
                      <div style={{ fontWeight: '600' }}>{order.user.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '3px' }}>
                        Email
                      </div>
                      <div style={{ fontWeight: '500' }}>{order.user.email}</div>
                    </div>
                  </div>

                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>
                    Dirección de Envío
                  </h4>
                  <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '3px' }}>
                        Dirección
                      </div>
                      <div style={{ fontWeight: '500' }}>{order.shippingAddress.address}</div>
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '3px' }}>
                        Ciudad
                      </div>
                      <div style={{ fontWeight: '500' }}>{order.shippingAddress.city}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '3px' }}>
                        Teléfono
                      </div>
                      <div style={{ fontWeight: '500' }}>{order.shippingAddress.phone}</div>
                    </div>
                  </div>

                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>
                    Cambiar Estado
                  </h4>
                  <select
                    className="form-select"
                    value={order.status}
                    onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Procesando">Procesando</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Entregado">Entregado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default Orders;