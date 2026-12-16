import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ProductCard from './Components/ProductCard';
import { API_BASE, CATEGORIES, getWishlist } from './utils/storeHelpers';
import { downloadOrderInvoicePdf } from './utils/invoicePdf';

const EMPTY_PRODUCT_FORM = {
  name: '',
  category: "Women",
  sizes: 'S, M, L, XL',
  color: '',
  price: '',
  stock: '10',
  imageUrl: '',
};

function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });
  const token = localStorage.getItem('token');

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    mobile: user?.mobile || '',
    address: user?.address || '',
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersErr, setOrdersErr] = useState('');

  // Wishlist state
  const [wishlist, setWishlist] = useState(() => getWishlist());

  // Admin state
  const [adminProducts, setAdminProducts] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT_FORM);
  const [adminMsg, setAdminMsg] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [savingProd, setSavingProd] = useState(false);

  useEffect(() => {
    const syncWishlist = () => setWishlist(getWishlist());
    window.addEventListener('wishlistUpdated', syncWishlist);
    return () => window.removeEventListener('wishlistUpdated', syncWishlist);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/api/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load orders');
        if (active) {
          setOrders(Array.isArray(data) ? data : []);
          setOrdersErr('');
        }
      } catch (err) {
        if (active) setOrdersErr(err.message);
      } finally {
        if (active) setLoadingOrders(false);
      }
    }

    async function loadAdmin() {
      if (!token || user?.role !== 'admin') return;
      try {
        const [prodRes, ordRes] = await Promise.all([
          fetch(`${API_BASE}/api/products`),
          fetch(`${API_BASE}/api/orders`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        if (prodRes.ok && active) {
          const pData = await prodRes.json();
          setAdminProducts(Array.isArray(pData) ? pData : []);
        }
        if (ordRes.ok && active) {
          const oData = await ordRes.json();
          setAdminOrders(Array.isArray(oData) ? oData : []);
        }
      } catch {
        // Ignore transient error
      }
    }

    if (activeTab === 'orders' && token) {
      loadOrders();
    }
    if (activeTab === 'admin' && token && user?.role === 'admin') {
      loadAdmin();
    }

    return () => {
      active = false;
    };
  }, [activeTab, token, user?.role]);

  const setTab = (tab) => {
    if (tab === 'orders' && token) {
      setLoadingOrders(true);
    }
    setSearchParams({ tab }, { replace: true });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!user?._id || !token) return;
    setProfileMsg('');
    setProfileErr('');

    try {
      setSavingProfile(true);
      const res = await fetch(`${API_BASE}/api/users/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update profile');

      const updatedUser = data.user || { ...user, ...profileForm };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      window.dispatchEvent(new Event('storage'));
      setProfileMsg('Profile updated successfully!');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const refreshAdminData = async () => {
    if (!token || user?.role !== 'admin') return;
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch(`${API_BASE}/api/products`),
        fetch(`${API_BASE}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (prodRes.ok) {
        const pData = await prodRes.json();
        setAdminProducts(Array.isArray(pData) ? pData : []);
      }
      if (ordRes.ok) {
        const oData = await ordRes.json();
        setAdminOrders(Array.isArray(oData) ? oData : []);
      }
    } catch {
      // Ignore transient error
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!token) return;
    setAdminMsg('');
    setAdminErr('');

    const payload = {
      name: prodForm.name.trim(),
      category: prodForm.category.trim(),
      sizes: prodForm.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      color: prodForm.color.trim(),
      price: Number(prodForm.price),
      stock: Number(prodForm.stock),
      imageUrl: prodForm.imageUrl.trim(),
    };

    try {
      setSavingProd(true);
      const url = editingId
        ? `${API_BASE}/api/products/${editingId}`
        : `${API_BASE}/api/products`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save product');

      setAdminMsg(editingId ? 'Product updated!' : 'New product added!');
      setEditingId('');
      setProdForm(EMPTY_PRODUCT_FORM);
      await refreshAdminData();
    } catch (err) {
      setAdminErr(err.message);
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAdminMsg('Product deleted.');
        await refreshAdminData();
      }
    } catch {
      // Ignore
    }
  };

  const startEditProduct = (prod) => {
    setEditingId(prod._id);
    setProdForm({
      name: prod.name || '',
      category: prod.category || "Women's Fashion",
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : prod.sizes || 'M, L',
      color: prod.color || '',
      price: String(prod.price ?? ''),
      stock: String(prod.stock ?? 10),
      imageUrl: prod.imageUrl || '',
    });
    setAdminMsg('');
    setAdminErr('');
  };

  if (!token && activeTab !== 'wishlist') {
    return (
      <section className="cart-section">
        <div className="cart-empty-card">
          <h2>My Account</h2>
          <p>Sign in to view your profile, saved address, and order history.</p>
          <button type="button" className="auth-btn" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-section">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <p className="section-kicker" style={{ textAlign: 'left' }}>MEMBER PORTAL</p>
            <h1>
              {user ? `Welcome, ${user.first_name}` : 'Your Wishlist'}
            </h1>
          </div>

          <div className="dashboard-tabs">
            {token && (
              <>
                <button
                  type="button"
                  className={`dash-tab ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => setTab('profile')}
                >
                  Profile
                </button>
                <button
                  type="button"
                  className={`dash-tab ${activeTab === 'orders' ? 'active' : ''}`}
                  onClick={() => setTab('orders')}
                >
                  My Orders
                </button>
              </>
            )}
            <button
              type="button"
              className={`dash-tab ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setTab('wishlist')}
            >
              Wishlist ({wishlist.length})
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                className={`dash-tab ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setTab('admin')}
              >
                Admin Store
              </button>
            )}
          </div>
        </div>

        {activeTab === 'profile' && token && (
          <div className="dash-card">
            <h2>Profile & Shipping Details</h2>
            <p className="dash-subtext">
              Signed in as <strong>{user?.email}</strong> · Role:{' '}
              <span className="role-pill">{user?.role || 'customer'}</span>
            </p>

            <form onSubmit={handleProfileSave} className="auth-form">
              <div className="auth-row">
                <div className="auth-field">
                  <label htmlFor="prof-first">First Name</label>
                  <input
                    id="prof-first"
                    type="text"
                    value={profileForm.first_name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, first_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="prof-last">Last Name</label>
                  <input
                    id="prof-last"
                    type="text"
                    value={profileForm.last_name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, last_name: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="auth-row">
                <div className="auth-field">
                  <label htmlFor="prof-mobile">Mobile Number</label>
                  <input
                    id="prof-mobile"
                    type="tel"
                    value={profileForm.mobile}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, mobile: e.target.value })
                    }
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="prof-address">Default Shipping Address</label>
                  <input
                    id="prof-address"
                    type="text"
                    value={profileForm.address}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, address: e.target.value })
                    }
                    placeholder="Street, Area, City"
                  />
                </div>
              </div>

              {profileErr && <p className="auth-error">{profileErr}</p>}
              {profileMsg && <p className="auth-success">{profileMsg}</p>}

              <div className="dash-form-actions">
                <button type="submit" className="auth-btn" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'orders' && token && (
          <div className="dash-orders-wrap">
            {loadingOrders && <p className="status-text">Loading your orders...</p>}
            {ordersErr && <p className="auth-error">{ordersErr}</p>}

            {!loadingOrders && !ordersErr && orders.length === 0 && (
              <div className="cart-empty-card">
                <h3>No orders yet</h3>
                <p>Once you place an order, its invoice and tracking status appear here.</p>
                <button type="button" className="auth-btn" onClick={() => navigate('/shop')}>
                  Start Shopping
                </button>
              </div>
            )}

            {orders.map((order) => (
              <div key={order._id} className="order-history-card">
                <div className="order-history-top">
                  <div>
                    <span className="order-inv">{order.invoiceNumber || order._id}</span>
                    <p className="order-date">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="order-badges">
                    <span className="status-badge">{order.orderStatus || 'Placed'}</span>
                    <span className="status-badge paid">
                      {order.paymentStatus || 'Paid (Simulated)'}
                    </span>
                    <strong className="order-total">
                      ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                <p className="order-ship-line">
                  <strong>Delivery:</strong> {order.shippingAddress}
                </p>

                <div className="order-items-list">
                  {(order.items || []).map((it, idx) => (
                    <div key={`${it.productId || idx}-${idx}`} className="order-item-row">
                      <span>
                        {it.name} ({it.size}, {it.color}) × {it.quantity}
                      </span>
                      <span>
                        ₹{(Number(it.price || 0) * Number(it.quantity || 1)).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="secondary-action-btn"
                    onClick={() =>
                      downloadOrderInvoicePdf(
                        order,
                        [user?.first_name, user?.last_name].filter(Boolean).join(' ') || 'Customer'
                      )
                    }
                  >
                    Download Invoice (PDF)
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div>
            {wishlist.length === 0 ? (
              <div className="cart-empty-card">
                <h3>Your Wishlist is Empty</h3>
                <p>Tap the heart icon on any clothing piece to save it for later.</p>
                <button type="button" className="auth-btn" onClick={() => navigate('/shop')}>
                  Explore Styles
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {wishlist.map((item) => (
                  <ProductCard key={item._id || item.id} product={item} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && user?.role === 'admin' && (
          <div className="admin-grid">
            <div className="dash-card">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={handleSaveProduct} className="auth-form">
                <div className="auth-row">
                  <div className="auth-field">
                    <label htmlFor="adm-name">Product Name</label>
                    <input
                      id="adm-name"
                      type="text"
                      value={prodForm.name}
                      onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      placeholder="e.g. Classic Linen Shirt"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="adm-cat">Category</label>
                    <select
                      id="adm-cat"
                      className="shop-filter-select"
                      value={prodForm.category}
                      onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="auth-row">
                  <div className="auth-field">
                    <label htmlFor="adm-color">Color(s)</label>
                    <input
                      id="adm-color"
                      type="text"
                      value={prodForm.color}
                      onChange={(e) => setProdForm({ ...prodForm, color: e.target.value })}
                      placeholder="e.g. Ivory, Olive"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="adm-sizes">Sizes (comma separated)</label>
                    <input
                      id="adm-sizes"
                      type="text"
                      value={prodForm.sizes}
                      onChange={(e) => setProdForm({ ...prodForm, sizes: e.target.value })}
                      placeholder="S, M, L, XL"
                      required
                    />
                  </div>
                </div>

                <div className="auth-row">
                  <div className="auth-field">
                    <label htmlFor="adm-price">Price (₹)</label>
                    <input
                      id="adm-price"
                      type="number"
                      min="1"
                      value={prodForm.price}
                      onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="adm-stock">Stock</label>
                    <input
                      id="adm-stock"
                      type="number"
                      min="0"
                      value={prodForm.stock}
                      onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="adm-img">Image URL (Optional)</label>
                  <input
                    id="adm-img"
                    type="text"
                    value={prodForm.imageUrl}
                    onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                    placeholder="https://... (leave blank for category fallback)"
                  />
                </div>

                {adminErr && <p className="auth-error">{adminErr}</p>}
                {adminMsg && <p className="auth-success">{adminMsg}</p>}

                <div className="dash-form-actions">
                  <button type="submit" className="auth-btn" disabled={savingProd}>
                    {savingProd
                      ? 'Saving...'
                      : editingId
                      ? 'Update Product'
                      : 'Add Product'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="secondary-action-btn"
                      onClick={() => {
                        setEditingId('');
                        setProdForm(EMPTY_PRODUCT_FORM);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="dash-card">
              <h2>Store Catalog ({adminProducts.length})</h2>
              <div className="admin-table-list">
                {adminProducts.map((p) => (
                  <div key={p._id} className="admin-row-item">
                    <div>
                      <strong>{p.name}</strong>
                      <p className="cart-item-meta">
                        {p.category} · ₹{p.price} · Stock: {p.stock}
                      </p>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="show-all-btn"
                        onClick={() => startEditProduct(p)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => handleDeleteProduct(p._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dash-card">
              <h2>All Customer Orders ({adminOrders.length})</h2>
              <div className="admin-table-list">
                {adminOrders.map((ord) => (
                  <div key={ord._id} className="admin-row-item">
                    <div>
                      <strong>{ord.invoiceNumber || ord._id}</strong>
                      <p className="cart-item-meta">
                        {ord.userId?.first_name
                          ? `${ord.userId.first_name} (${ord.userId.email})`
                          : 'Customer'}{' '}
                        · ₹{Number(ord.totalAmount || 0).toLocaleString('en-IN')} ·{' '}
                        {ord.orderStatus}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Dashboard;
