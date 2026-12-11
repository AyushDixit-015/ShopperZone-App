import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCategoryFallbackImage,
  getProductImage,
  isWishlisted,
  toggleWishlistItem,
} from '../utils/storeHelpers';

function ProductCard({ product }) {
  const navigate = useNavigate();
  const productId = product._id || product.id;
  const [wishlisted, setWishlisted] = useState(() => isWishlisted(productId));

  useEffect(() => {
    const syncWishlist = () => setWishlisted(isWishlisted(productId));
    window.addEventListener('wishlistUpdated', syncWishlist);
    return () => window.removeEventListener('wishlistUpdated', syncWishlist);
  }, [productId]);

  const imgSrc = getProductImage(product);
  const sizesText = Array.isArray(product.sizes)
    ? product.sizes.join(', ')
    : product.sizes;
  const stockCount = Number(product.stock ?? 0);

  const handleToggleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlistItem(product);
  };

  return (
    <div
      className="product-card"
      onClick={() => navigate(`/product/${productId}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/product/${productId}`);
        }
      }}
    >
      <div className="product-img-wrap">
        <img
          src={imgSrc}
          alt={product.name || 'Clothing product'}
          onError={(e) => {
            e.currentTarget.src = getCategoryFallbackImage(product.category);
          }}
        />
        <button
          type="button"
          className={`card-wishlist-btn ${wishlisted ? 'active' : ''}`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          title={wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
          onClick={handleToggleWishlist}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={wishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
        {stockCount <= 0 && <span className="stock-pill out">Out of Stock</span>}
        {stockCount > 0 && stockCount <= 5 && (
          <span className="stock-pill low">Only {stockCount} left</span>
        )}
      </div>

      <div className="product-info">
        <span className="product-category">{product.category || 'Fashion'}</span>
        <h3>{product.name}</h3>
        {product.color && <p className="product-meta">Color: {product.color}</p>}
        {sizesText && <p className="product-meta">Sizes: {sizesText}</p>}

        <div className="product-footer">
          <span className="product-price">
            ₹{Number(product.price || 0).toLocaleString('en-IN')}
          </span>
          <button
            type="button"
            className="auth-btn"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/product/${productId}`);
            }}
          >
            View Product
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
