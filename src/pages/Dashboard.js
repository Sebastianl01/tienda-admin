import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { LayoutDashboard, Package, ShoppingCart, LogOut, DollarSign, Users, TrendingUp, AlertCircle } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const COLORS = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c'];

function Dashboard({ user, logout }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo')).token;
      const { data } = await axios.get(`${API_URL}/stats/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setStats(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMonthName = (month) => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return months[month - 1];
  };

  if (loading) {
    return <div className="loading">Cargando estadísticas...</div>;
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
          <Link to="/" className="nav-link active">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/products" className="nav-link">
            <Package size={20} />
            <span>Productos</span>
          </Link>
          <Link to="/orders" className="nav-link">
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
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Resumen general de la tienda</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Ventas</h3>
              <div className="stat-value">${stats?.summary.totalSales.toLocaleString()}</div>
            </div>
            <div className="stat-icon blue">
              <DollarSign size={28} color="white" />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Pedidos</h3>
              <div className="stat-value">{stats?.summary.totalOrders}</div>
            </div>
            <div className="stat-icon green">
              <ShoppingCart size={28} color="white" />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Productos</h3>
              <div className="stat-value">{stats?.summary.totalProducts}</div>
            </div>
            <div className="stat-icon orange">
              <Package size={28} color="white" />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Clientes</h3>
              <div className="stat-value">{stats?.summary.totalUsers}</div>
            </div>
            <div className="stat-icon purple">
              <Users size={28} color="white" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          {/* Sales by Month */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Ventas por Mes</h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.salesByMonth.map(item => ({
                month: getMonthName(item._id.month),
                ventas: item.totalSales
              }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="ventas" fill="#3498db" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sales by Category */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Ventas por Categoría</h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats?.salesByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry._id}: $${entry.totalSales.toLocaleString()}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="totalSales"
                >
                  {stats?.salesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Two Column Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Top Products */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Productos Más Vendidos</h3>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Vendidos</th>
                    <th>Precio</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.topProducts.map(product => (
                    <tr key={product._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={product.image} alt={product.name} className="product-image-small" />
                          <span>{product.name}</span>
                        </div>
                      </td>
                      <td><span className="badge badge-success">{product.sold}</span></td>
                      <td style={{ fontWeight: 'bold', color: '#3498db' }}>${product.price.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low Stock Products */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Productos con Bajo Stock</h3>
            </div>
            {stats?.lowStockProducts.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: '32px' }}>✓</div>
                <p>Todos los productos tienen stock suficiente</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Stock</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.lowStockProducts.map(product => (
                      <tr key={product._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img src={product.image} alt={product.name} className="product-image-small" />
                            <span>{product.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-warning">{product.stock}</span>
                        </td>
                        <td>
                          <AlertCircle size={18} color="#f39c12" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">Pedidos Recientes</h3>
            <Link to="/orders" className="btn btn-primary btn-sm">Ver Todos</Link>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentOrders.map(order => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-8)}</td>
                    <td>{order.user.name}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString('es-CO')}</td>
                    <td style={{ fontWeight: 'bold', color: '#3498db' }}>
                      ${order.totalAmount.toLocaleString()}
                    </td>
                    <td>
                      <span className={`badge ${
                        order.status === 'Entregado' ? 'badge-success' :
                        order.status === 'Enviado' ? 'badge-info' :
                        order.status === 'Procesando' ? 'badge-warning' :
                        'badge-secondary'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;