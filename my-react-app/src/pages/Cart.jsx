import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  API_BASE,
  getCategoryFallbackImage,
  getProductImage,
} from '../utils/storeHelpers';

function Cart() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');

  const fetchCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setLoading(true);
      setError('');

      const res = await fetch(`${API_BASE}/api/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to load cart');
      }

      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    let active = true;

    async function loadInitialCart() {
      try {
        const res = await fetch(`${API_BASE}/api/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load cart');
        }
        if (active) {
          setItems(Array.isArray(data.items) ? data.items : []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialCart();
    return () => {
      active = false;
    };
  }, []);

  const getProductId = (item) => {
    if (!item?.productId) return '';
    return typeof item.productId === 'object' ? item.productId._id : item.productId;
  };

  const getProductDetails = (item) => {
    return typeof item?.productId === 'object' && item.productId !== null
      ? item.productId
      : {};
  };

  const handleUpdateQty = async (item, nextQty) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const productId = getProductId(item);
    const key = `${productId}-${item.size || ''}-${item.color || ''}`;

    try {
      setBusyKey(key);
      setError('');

      const res = await fetch(`${API_BASE}/api/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          size: item.size,
          color: item.color,
          quantity: nextQty,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update cart');
      }

      await fetchCart();
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  };

  const token = localStorage.getItem('token');

  if (!token) {
    return (
      <section className="cart-section">
        <div className="cart-empty-card">
          <h2>Your Cart</h2>
          <p>Please sign in to view and manage your ShopperZone cart.</p>
          <button type="button" className="auth-btn" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="cart-section">
        <p className="status-text">Loading your cart...</p>
      </section>
    );
  }

  const subtotal = items.reduce((sum, item) => {
    const prod = getProductDetails(item);
    const unitPrice = Number(item.price ?? prod.price ?? 0);
    const qty = Number(item.quantity || 1);
    return sum + unitPrice * qty;
  }, 0);

  return (
    <section className="cart-section">
      <div className="cart-header">
        <div>
          <p className="section-kicker" style={{ textAlign: 'left' }}>YOUR BAG</p>
          <h1>Shopping Cart</h1>
        </div>
        <button type="button" className="show-all-btn" onClick={() => navigate('/shop')}>
          ← Continue Shopping
        </button>
      </div>

      {error && <p className="auth-error">{error}</p>}

      {items.length === 0 ? (
        <div className="cart-empty-card">
          <h2>Your cart is empty</h2>
          <p>Looks like you haven&apos;t added any styles yet.</p>
          <button type="button" className="auth-btn" onClick={() => navigate('/shop')}>
            Explore Products
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            {items.map((item, idx) => {
              const prod = getProductDetails(item);
              const productId = getProductId(item);
              const key = `${productId}-${item.size || ''}-${item.color || ''}-${idx}`;
              const busy = busyKey === `${productId}-${item.size || ''}-${item.color || ''}`;
              const unitPrice = Number(item.price ?? prod.price ?? 0);
              const qty = Number(item.quantity || 1);
              const imgSrc = getProductImage(prod);

              return (
                <div key={key} className="cart-item-card">
                  <img
                    src={imgSrc}
                    alt={prod.name || 'Cart item'}
                    className="cart-item-img"
                    onClick={() => productId && navigate(`/product/${productId}`)}
                    onError={(e) => {
                      e.currentTarget.src = getCategoryFallbackImage(prod.category);
                    }}
                  />

                  <div className="cart-item-details">
                    <h3
                      className="cart-item-title-link"
                      onClick={() => productId && navigate(`/product/${productId}`)}
                    >
                      {prod.name || 'Product'}
                    </h3>
                    <p className="cart-item-meta">
                      {item.size ? `Size: ${item.size}` : ''}
                      {item.size && item.color ? ' · ' : ''}
                      {item.color ? `Color: ${item.color}` : ''}
                    </p>
                    <p className="cart-item-price">
                      ₹{unitPrice.toLocaleString('en-IN')} each
                    </p>
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUpdateQty(item, qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUpdateQty(item, qty + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <p className="cart-line-total">
                      ₹{(unitPrice * qty).toLocaleString('en-IN')}
                    </p>

                    <button
                      type="button"
                      className="cart-remove-btn"
                      disabled={busy}
                      onClick={() => handleUpdateQty(item, 0)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="cart-summary-card">
            <h2>Order Summary</h2>
            <div className="cart-summary-row">
              <span>Items</span>
              <span>{items.reduce((acc, it) => acc + Number(it.quantity || 1), 0)}</span>
            </div>
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span className="free-tag">Free</span>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span>Total</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <button
              type="button"
              className="auth-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout →
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}

export default Cart;
