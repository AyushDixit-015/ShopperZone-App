import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ProductCard from '../Components/ProductCard';
import {
  API_BASE,
  CATEGORIES,
  matchesSelectedCategory,
  normalizeSearchText,
} from '../utils/storeHelpers';

function Shop() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchText = searchParams.get('search') || '';
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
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
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const qRaw = searchText.trim().toLowerCase();
    const qCompact = normalizeSearchText(searchText);

    const list = products.filter((item) => {
      if (!matchesSelectedCategory(item.category, selectedCategory)) {
        return false;
      }

      if (selectedSize !== 'All') {
        const itemSizes = Array.isArray(item.sizes)
          ? item.sizes.map((s) => String(s).toUpperCase())
          : String(item.sizes || '')
              .split(',')
              .map((s) => s.trim().toUpperCase());
        if (!itemSizes.includes(selectedSize)) return false;
      }

      if (qRaw) {
        const rawHaystack = [item.name, item.category, item.color, item.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        const compactHaystack = normalizeSearchText(rawHaystack);

        const matchesRaw = rawHaystack.includes(qRaw);
        const matchesCompact = qCompact && compactHaystack.includes(qCompact);

        if (!matchesRaw && !matchesCompact) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    if (sortBy === 'newest') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    return list;
  }, [products, searchText, selectedCategory, selectedSize, sortBy]);

  const handleSearchChange = (value) => {
    if (value) {
      setSearchParams({ search: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedSize('All');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  return (
    <section className="categories">
      <div className="shop-header-block">
        <p className="section-kicker">CURATED COLLECTION</p>
        <h1>Explore Our Collection</h1>
        <p>Find your favourite style across clothing, footwear, and accessories at ShopperZone</p>
      </div>

      <div className="category-list">
        {CATEGORIES.map((category) => (
          <div
            className="category-card"
            key={category.name}
            onClick={() =>
              navigate(`/shop/category/${encodeURIComponent(category.name)}`)
            }
          >
            <img src={category.image} alt={category.name} />
            <h3>{category.name}</h3>
          </div>
        ))}
      </div>

      <div className="products-section">
        <div className="products-header">
          <div>
            <h2>
              {searchText.trim()
                ? `Search Results for "${searchText.trim()}"`
                : selectedCategory === 'All'
                ? 'All Products'
                : selectedCategory}
            </h2>
            {!loading && !error && (
              <p className="products-count-sub">
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
              </p>
            )}
          </div>

          {(searchText || selectedCategory !== 'All' || selectedSize !== 'All' || sortBy !== 'featured') && (
            <button type="button" className="show-all-btn" onClick={resetFilters}>
              Clear Filters
            </button>
          )}
        </div>

        <div className="shop-toolbar">
          <input
            type="text"
            className="shop-filter-input"
            placeholder="Search by product name, color, or category..."
            value={searchText}
            onChange={(e) => handleSearchChange(e.target.value)}
          />

          <div className="shop-filter-controls">
            <select
              aria-label="Filter by category"
              className="shop-filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by size"
              className="shop-filter-select"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
            >
              <option value="All">All Sizes</option>
              <option value="S">Size S</option>
              <option value="M">Size M</option>
              <option value="L">Size L</option>
              <option value="XL">Size XL</option>
            </select>

            <select
              aria-label="Sort products"
              className="shop-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading && <p className="status-text">Loading products...</p>}
        {error && <p className="status-text error-text">{error}</p>}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="empty-state-box">
            <p>No products matched your current search or filters.</p>
            <button type="button" className="auth-btn empty-state-btn" onClick={resetFilters}>
              Show All Products
            </button>
          </div>
        )}

        <div className="products-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Shop;
