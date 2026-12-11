import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../Components/ProductCard';
import { API_BASE, matchesSelectedCategory } from '../utils/storeHelpers';

function CategoryProducts() {
  const { categoryName } = useParams();
  const navigate = useNavigate();

  const decodedCategory = decodeURIComponent(categoryName || '');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_BASE}/api/products`);
        if (!res.ok) {
          throw new Error(`Failed to load products (Status: ${res.status})`);
        }
        const data = await res.json();
        if (active) {
          setProducts(Array.isArray(data) ? data : data.products || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [decodedCategory]);

  const categoryItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = products.filter((item) => {
      if (!matchesSelectedCategory(item.category, decodedCategory)) return false;
      if (q) {
        const haystack = [item.name, item.color].filter(Boolean).join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    return list;
  }, [products, decodedCategory, searchText, sortBy]);

  return (
    <section className="categories">
      <div className="products-section category-page-top">
        <div className="products-header">
          <div>
            <p className="section-kicker" style={{ textAlign: 'left' }}>CATEGORY COLLECTION</p>
            <h2>{decodedCategory || 'Category'}</h2>
            {!loading && !error && (
              <p className="products-count-sub">
                {categoryItems.length} {categoryItems.length === 1 ? 'item' : 'items'} available
              </p>
            )}
          </div>
          <button
            type="button"
            className="show-all-btn"
            onClick={() => navigate('/shop')}
          >
            ← Back to Shop
          </button>
        </div>

        <div className="shop-toolbar">
          <input
            type="text"
            className="shop-filter-input"
            placeholder={`Search in ${decodedCategory}...`}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <div className="shop-filter-controls">
            <select
              aria-label="Sort category products"
              className="shop-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading && <p className="status-text">Loading products...</p>}
        {error && <p className="status-text error-text">{error}</p>}

        {!loading && !error && categoryItems.length === 0 && (
          <div className="empty-state-box">
            <p>No products found in {decodedCategory}.</p>
            <button
              type="button"
              className="auth-btn empty-state-btn"
              onClick={() => navigate('/shop')}
            >
              Browse All Categories
            </button>
          </div>
        )}

        <div className="products-grid">
          {categoryItems.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoryProducts;
