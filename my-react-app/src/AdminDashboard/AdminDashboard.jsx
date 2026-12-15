import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createProduct,
  deleteProduct,
  fetchOrders,
  fetchProducts,
  fetchUsers,
  updateOrderStatus,
  updateProduct,
} from './adminApi';
import OverviewTab from './OverviewTab';
import ProductsTab from './ProductsTab';
import OrdersTab from './OrdersTab';
import CustomersTab from './CustomersTab';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const token = localStorage.getItem('token');

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    currentUser = null;
  }
  const isAdminUser = currentUser?.role === 'admin';

  const loadAll = async () => {
    try {
      setLoading(true);
      setError('');
      const [prodsRes, ordsRes, usersRes] = await Promise.allSettled([
        fetchProducts(),
        fetchOrders(),
        fetchUsers(),
      ]);

      if (prodsRes.status === 'fulfilled') setProducts(prodsRes.value);
      if (ordsRes.status === 'fulfilled') setOrders(ordsRes.value);
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value);

      if (
        prodsRes.status === 'rejected' &&
        ordsRes.status === 'rejected'
      ) {
        throw new Error(
          prodsRes.reason?.message || 'Unable to load admin data'
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || !isAdminUser) {
      setLoading(false);
      return;
    }
    loadAll();
  }, [token, isAdminUser]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setNotice('');
    setError('');
  };

  const handleCreateProduct = async (payload) => {
    try {
      setBusy(true);
      setError('');
      setNotice('');
      await createProduct(payload);
      setNotice('Product created.');
      setProducts(await fetchProducts());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateProduct = async (id, payload) => {
    try {
      setBusy(true);
      setError('');
      setNotice('');
      await updateProduct(id, payload);
      setNotice('Product updated.');
      setProducts(await fetchProducts());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      setBusy(true);
      setError('');
      setNotice('');
      await deleteProduct(id);
      setNotice('Product deleted.');
      setProducts(await fetchProducts());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      setBusy(true);
      setError('');
      setNotice('');
      await updateOrderStatus(orderId, status);
      setNotice('Order status updated.');
      setOrders(await fetchOrders());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <section className="admin-section">
        <div className="cart-empty-card">
          <h2>Admin Dashboard</h2>
          <p>Please sign in with an admin account to manage the store.</p>
          <button
            type="button"
            className="auth-btn"
            onClick={() => navigate('/login')}
          >
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  if (!isAdminUser) {
    return (
      <section className="admin-section">
        <div className="cart-empty-card">
          <h2>Access Denied</h2>
          <p>Only admin accounts can access the Admin Dashboard.</p>
          <button
            type="button"
            className="auth-btn"
            onClick={() => navigate('/shop')}
          >
            Back to Shop
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-section">
      <div className="admin-header">
        <div>
          <p className="product-detail-cat">STORE MANAGEMENT</p>
          <h1>Admin Dashboard</h1>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={`option-pill ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleTabChange('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            className={`option-pill ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => handleTabChange('products')}
          >
            Products
          </button>
          <button
            type="button"
            className={`option-pill ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => handleTabChange('orders')}
          >
            Orders
          </button>
          <button
            type="button"
            className={`option-pill ${activeTab === 'customers' ? 'active' : ''}`}
            onClick={() => handleTabChange('customers')}
          >
            Customers
          </button>
        </div>
      </div>

      {error && <p className="auth-error">{error}</p>}
      {notice && <p className="auth-success">{notice}</p>}

      {loading ? (
        <p className="shop-status">Loading admin dashboard...</p>
      ) : activeTab === 'overview' ? (
        <OverviewTab products={products} orders={orders} users={users} />
      ) : activeTab === 'products' ? (
        <ProductsTab
          products={products}
          onCreate={handleCreateProduct}
          onUpdate={handleUpdateProduct}
          onDelete={handleDeleteProduct}
          busy={busy}
        />
      ) : activeTab === 'orders' ? (
        <OrdersTab
          orders={orders}
          onStatusChange={handleStatusChange}
          busy={busy}
        />
      ) : (
        <CustomersTab users={users} />
      )}
    </section>
  );
}

export default AdminDashboard;