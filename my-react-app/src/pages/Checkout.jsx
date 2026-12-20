import { downloadOrderInvoicePdf } from '../utils/invoicePdf';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  API_BASE,
  getCategoryFallbackImage,
  getProductImage,
} from '../utils/storeHelpers';

const NAME_REGEX = /^[A-Za-z\s'-]{2,50}$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;
const CITY_REGEX = /^[A-Za-z\s,.'-]{2,80}$/;

const PAYMENT_RAZORPAY = 'Razorpay (Test)';
const PAYMENT_SIMULATED = 'UPI / Card (Simulated)';
const PAYMENT_COD = 'Cash on Delivery';

function Checkout() {
  const navigate = useNavigate();

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const [fullName, setFullName] = useState(
    [storedUser?.first_name, storedUser?.last_name].filter(Boolean).join(' ')
  );
  const [mobile, setMobile] = useState(storedUser?.mobile || '');
  const [street, setStreet] = useState(storedUser?.address || '');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_RAZORPAY);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    let active = true;

    async function loadCart() {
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

    loadCart();
    return () => {
      active = false;
    };
  }, []);

  const token = localStorage.getItem('token');

  if (!token) {
    return (
      <section className="cart-section">
        <div className="cart-empty-card">
          <h2>Checkout</h2>
          <p>Please sign in to complete your order.</p>
          <button type="button" className="auth-btn" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
      </section>
    );
  }

  if (placedOrder) {
    return (
      <section className="cart-section">
        <div className="order-success-card">
          <div className="order-success-icon">✓</div>
          <p className="section-kicker">ORDER CONFIRMED</p>
          <h1>Thank you for shopping with ShopperZone!</h1>
          <p className="order-success-sub">
            Your order has been placed and your invoice has been generated.
          </p>

          <div className="order-success-actions">
            <button
              type="button"
              className="auth-btn"
              onClick={() =>
                downloadOrderInvoicePdf(
                  placedOrder,
                  fullName.trim() ||
                    [storedUser?.first_name, storedUser?.last_name]
                      .filter(Boolean)
                      .join(' ') ||
                    'Customer'
                )
              }
            >
              Download Invoice (PDF)
            </button>
            <button
              type="button"
              className="secondary-action-btn"
              onClick={() => navigate('/dashboard?tab=orders')}
            >
              View My Orders
            </button>
            <button
              type="button"
              className="secondary-action-btn"
              onClick={() => navigate('/shop')}
            >
              Continue Shopping
            </button>
          </div>

          <div className="invoice-meta-grid">
            <div>
              <span>Invoice Number</span>
              <strong>{placedOrder.invoiceNumber || placedOrder._id}</strong>
            </div>
            <div>
              <span>Order Status</span>
              <strong>{placedOrder.orderStatus || 'Placed'}</strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>{placedOrder.paymentStatus || 'Paid (Simulated)'}</strong>
            </div>
            <div>
              <span>Total Paid</span>
              <strong>₹{Number(placedOrder.totalAmount || 0).toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <div className="invoice-address-box">
            <strong>Shipping To:</strong>
            <p>{placedOrder.shippingAddress}</p>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="cart-section">
        <p className="status-text">Preparing checkout...</p>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="cart-section">
        <div className="cart-empty-card">
          <h2>Nothing to Checkout</h2>
          <p>Your cart is currently empty. Add items before checking out.</p>
          <button type="button" className="auth-btn" onClick={() => navigate('/shop')}>
            Explore Collection
          </button>
        </div>
      </section>
    );
  }

  const subtotal = items.reduce((sum, item) => {
    const prod = typeof item.productId === 'object' && item.productId ? item.productId : {};
    const price = Number(item.price ?? prod.price ?? 0);
    return sum + price * Number(item.quantity || 1);
  }, 0);

  const placeBackendOrder = async (shippingAddress, paymentDetails = {}) => {
    const res = await fetch(`${API_BASE}/api/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        shippingAddress,
        paymentMethod,
        ...paymentDetails,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Could not place order');
    }

    window.dispatchEvent(new Event('cartUpdated'));
    setPlacedOrder(data.order || data);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedMobile = mobile.trim();
    const trimmedStreet = street.trim();
    const trimmedCity = city.trim();
    const trimmedPincode = pincode.trim();

    if (!NAME_REGEX.test(trimmedName)) {
      setError('Full name must contain only letters (2–50 characters).');
      return;
    }

    if (!MOBILE_REGEX.test(trimmedMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!trimmedStreet) {
      setError('Please enter your delivery street address.');
      return;
    }

    if (!CITY_REGEX.test(trimmedCity)) {
      setError('City and state must contain only letters (no numbers).');
      return;
    }

    if (!PINCODE_REGEX.test(trimmedPincode)) {
      setError('Please enter a valid 6-digit pincode.');
      return;
    }

    const addressParts = [
      trimmedName,
      `Ph: ${trimmedMobile}`,
      trimmedStreet,
      trimmedCity,
      `PIN: ${trimmedPincode}`,
      `Payment: ${paymentMethod}`,
    ];
    const shippingAddress = addressParts.join(', ');

    try {
      setSubmitting(true);

      if (paymentMethod !== PAYMENT_RAZORPAY) {
        await placeBackendOrder(shippingAddress);
        return;
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay checkout SDK did not load. Check your internet or refresh.');
      }

      // 1. Backend se Razorpay order ID mango
      const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.message || 'Could not initiate Razorpay order');
      }

      // 2. Razorpay Test Checkout modal open karo
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'ShopperZone',
        description: 'Order Payment (Test Mode)',
        order_id: orderData.orderId,
        prefill: {
          name: trimmedName,
          contact: trimmedMobile,
          email: storedUser?.email || '',
        },
        theme: { color: '#3b281e' },
        handler: async (response) => {
          try {
            // 3. Signature verify karo
            const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.message || 'Payment verification failed');
            }

            // 4. Verified payment ke baad order place karo
            await placeBackendOrder(shippingAddress, {
              paymentStatus: 'Paid (Razorpay Test)',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
          } catch (verifyErr) {
            setError(verifyErr.message);
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError('Payment was cancelled before completion.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setSubmitting(false);
        setError(resp?.error?.description || 'Razorpay test payment failed.');
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="cart-section">
      <div className="cart-header">
        <div>
          <p className="section-kicker" style={{ textAlign: 'left' }}>SECURE CHECKOUT</p>
          <h1>Delivery & Payment</h1>
        </div>
        <button type="button" className="show-all-btn" onClick={() => navigate('/cart')}>
          ← Back to Cart
        </button>
      </div>

      <div className="cart-layout">
        <form onSubmit={handlePlaceOrder} className="checkout-form-card">
          <h2>Shipping Details</h2>

          <div className="auth-row">
            <div className="auth-field">
              <label htmlFor="chk-name">Full Name</label>
              <input
                id="chk-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Recipient name"
                pattern="[A-Za-z\s'\-]{2,50}"
                title="Only letters, spaces, hyphens, or apostrophes allowed"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="chk-mobile">Mobile Number</label>
              <input
                id="chk-mobile"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                title="Enter a valid 10-digit Indian mobile number"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="chk-street">Street Address / House No.</label>
            <input
              id="chk-street"
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="House/Flat No., Building, Area"
              required
            />
          </div>

          <div className="auth-row">
            <div className="auth-field">
              <label htmlFor="chk-city">City & State</label>
              <input
                id="chk-city"
                type="text"
                value={city}
                pattern="[A-Za-z\s,.'\-]{2,80}"
                title="City and state should contain only letters"
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai, Maharashtra"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="chk-pin">Pincode</label>
              <input
                id="chk-pin"
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="6-digit PIN"
                pattern="[0-9]{6}"
                maxLength={6}
                title="Enter a valid 6-digit pincode"
                required
              />
            </div>
          </div>

          <h2 className="checkout-subheading">Payment Method</h2>
          <div className="payment-options">
            {[PAYMENT_RAZORPAY, PAYMENT_SIMULATED, PAYMENT_COD].map((method) => (
              <label
                key={method}
                className={`payment-option ${paymentMethod === method ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                />
                <span>{method}</span>
              </label>
            ))}
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-btn" disabled={submitting}>
            {submitting
              ? paymentMethod === PAYMENT_RAZORPAY
                ? 'Opening Razorpay...'
                : 'Placing Order...'
              : paymentMethod === PAYMENT_RAZORPAY
              ? `Pay with Razorpay • ₹${subtotal.toLocaleString('en-IN')}`
              : `Place Order • ₹${subtotal.toLocaleString('en-IN')}`}
          </button>
        </form>

        <aside className="cart-summary-card">
          <h2>Order Summary</h2>

          <div className="checkout-mini-list">
            {items.map((item, idx) => {
              const prod =
                typeof item.productId === 'object' && item.productId ? item.productId : {};
              const price = Number(item.price ?? prod.price ?? 0);
              const qty = Number(item.quantity || 1);
              return (
                <div key={`${prod._id || idx}-${item.size}-${item.color}`} className="checkout-mini-item">
                  <img
                    src={getProductImage(prod)}
                    alt={prod.name || 'Item'}
                    onError={(e) => {
                      e.currentTarget.src = getCategoryFallbackImage(prod.category);
                    }}
                  />
                  <div className="checkout-mini-info">
                    <p className="checkout-mini-name">{prod.name || 'Product'}</p>
                    <p className="checkout-mini-meta">
                      {item.size} · {item.color} · Qty {qty}
                    </p>
                  </div>
                  <span className="checkout-mini-price">
                    ₹{(price * qty).toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="cart-summary-row">
            <span>Shipping</span>
            <span className="free-tag">Free</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>Order Total</span>
            <span>₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
