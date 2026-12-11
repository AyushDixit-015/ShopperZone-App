import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  API_BASE,
  getCategoryFallbackImage,
  getProductImage,
  isWishlisted,
  toggleWishlistItem,
} from '../utils/storeHelpers';

function Product() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Default');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError('');
        setFeedback('');

        const res = await fetch(`${API_BASE}/api/products/${id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Product not found');
        }

        const prod = data.product || data.data || data;
        if (!active) return;

        setProduct(prod);
        setWishlisted(isWishlisted(prod._id || id));

        const sizes =
          Array.isArray(prod.sizes) && prod.sizes.length > 0
            ? prod.sizes
            : typeof prod.sizes === 'string' && prod.sizes.trim()
            ? prod.sizes.split(',').map((s) => s.trim()).filter(Boolean)
            : ['S', 'M', 'L', 'XL'];

        const colors =
          Array.isArray(prod.colors) && prod.colors.length > 0
            ? prod.colors
            : prod.color
            ? String(prod.color).split(',').map((c) => c.trim()).filter(Boolean)
            : ['Classic'];

        setSelectedSize(sizes[0] || 'M');
        setSelectedColor(colors[0] || 'Classic');
        setQuantity(1);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const syncWishlist = () => setWishlisted(isWishlisted(product?._id || id));
    window.addEventListener('wishlistUpdated', syncWishlist);
    return () => window.removeEventListener('wishlistUpdated', syncWishlist);
  }, [product, id]);

  const handleAddToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    if (!product) return;

    try {
      setAdding(true);
      setFeedback('');
      setError('');

      const res = await fetch(`${API_BASE}/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product._id || id,
          size: selectedSize,
          color: selectedColor,
          quantity: Number(quantity) || 1,
          price: Number(product.price) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not add item to cart');
      }

      window.dispatchEvent(new Event('cartUpdated'));
      setFeedback('Added to cart successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <section className="product-detail-section">
        <p className="status-text">Loading product details...</p>
      </section>
    );
  }

  if (error && !product) {
    return (
      <section className="product-detail-section">
        <div className="empty-state-box">
          <p className="error-text">{error}</p>
          <button type="button" className="show-all-btn" onClick={() => navigate('/shop')}>
            Back to Shop
          </button>
        </div>
      </section>
    );
  }

  const sizeOptions =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : typeof product.sizes === 'string' && product.sizes.trim()
      ? product.sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : ['S', 'M', 'L', 'XL'];

  const colorOptions =
    Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors
      : product.color
      ? String(product.color).split(',').map((c) => c.trim()).filter(Boolean)
      : ['Classic'];

  const stockCount = Number(product.stock ?? 0);
  const outOfStock = stockCount <= 0;
  const imgSrc = getProductImage(product);

  return (
    <section className="product-detail-section">
      <div className="breadcrumb-row">
        <Link to="/shop">Shop</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/shop/category/${encodeURIComponent(product.category)}`}>
              {product.category}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="breadcrumb-current">{product.name}</span>
      </div>

      <div className="product-detail-card">
        <div className="product-detail-media">
          <img
            src={imgSrc}
            alt={product.name || 'Product'}
            onError={(e) => {
              e.currentTarget.src = getCategoryFallbackImage(product.category);
            }}
          />
        </div>

        <div className="product-detail-info">
          <div className="product-detail-top-row">
            <p className="product-detail-cat">{product.category || 'Collection'}</p>
            <span className={`detail-stock-badge ${outOfStock ? 'out' : 'in'}`}>
              {outOfStock ? 'Out of Stock' : `In Stock (${stockCount})`}
            </span>
          </div>

          <h1>{product.name}</h1>
          <p className="product-detail-price">
            ₹{Number(product.price || 0).toLocaleString('en-IN')}
          </p>

          {product.description && (
            <p className="product-detail-desc">{product.description}</p>
          )}

          <div className="product-option-group">
            <label>Select Size</label>
            <div className="product-option-pills">
              {sizeOptions.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`option-pill ${selectedSize === sz ? 'active' : ''}`}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="product-option-group">
            <label>Color</label>
            <div className="product-option-pills">
              {colorOptions.map((col) => (
                <button
                  key={col}
                  type="button"
                  className={`option-pill ${selectedColor === col ? 'active' : ''}`}
                  onClick={() => setSelectedColor(col)}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          <div className="product-option-group">
            <label>Quantity</label>
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => (stockCount > 0 ? Math.min(stockCount, q + 1) : q + 1))
                }
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}
          {feedback && <p className="auth-success">{feedback}</p>}

          <div className="product-actions">
            <button
              type="button"
              className="wishlist-button"
              onClick={() => toggleWishlistItem(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              title={wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            >
              {wishlisted ? '♥' : '♡'}
            </button>

            <button
              type="button"
              className="add-cart-button"
              onClick={handleAddToCart}
              disabled={adding || outOfStock}
            >
              {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              className="secondary-action-btn product-go-cart-btn"
              onClick={() => navigate('/cart')}
            >
              Go to Cart
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Product;
