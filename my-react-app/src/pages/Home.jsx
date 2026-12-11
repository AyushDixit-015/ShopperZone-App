import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import mainBackground from '../assets/Hero/Main background.jpg';
import footwear from '../assets/Hero/Footwear.jpg';
import bag from '../assets/Hero/Bag.jpg';
import closeup from '../assets/Hero/Closeup.jpg';
import fabric from '../assets/Hero/Fabric.jpg';
import ProductCard from '../Components/ProductCard';
import { API_BASE, CATEGORIES } from '../utils/storeHelpers';

function Home() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadFeatured() {
      try {
        const res = await fetch(`${API_BASE}/api/products`);
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.products || [];
        if (active) {
          setFeatured(list.slice(0, 4));
        }
      } catch {
        // Ignore silently if backend server isn't running yet
      } finally {
        if (active) setLoadingFeatured(false);
      }
    }

    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <section className="hero-section">
        <div
          className="hero-texture"
          style={{ backgroundImage: `url(${fabric})` }}
        />

        <div className="hero-content">
          <p className="subtitle">NEW COLLECTION — 2026</p>

          <h1>
            Discover Your Own
            <br />
            <span>Style.</span>
          </h1>

          <p className="description">
            Fashion is more than what you wear.
            Discover pieces that express your personality,
            confidence and individuality.
          </p>

          <div className="hero-cta-group">
            <Link to="/shop" className="shop-button">
              Explore Collection →
            </Link>
            <Link to="/about" className="hero-secondary-btn">
              Our Story
            </Link>
          </div>

          <p className="hero-note">
            STYLE IS A WAY TO SAY WHO YOU ARE.
          </p>
        </div>

        <div className="fashion-collage">
          <div className="main-fashion-image">
            <img src={mainBackground} alt="Fashion collection models" />
          </div>

          <div className="floating-image bag-image">
            <img src={bag} alt="Elegant handbag" />
          </div>

          <div className="floating-image footwear-image">
            <img src={footwear} alt="Fashion footwear" />
          </div>

          <div className="floating-image portrait-image">
            <img src={closeup} alt="Fashion portrait" />
          </div>

          <div className="collage-label">
            THE ART OF DRESSING
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-header-row">
          <div>
            <p className="section-kicker">CURATED DEPARTMENTS</p>
            <h2>Shop by Category</h2>
          </div>
          <Link to="/shop" className="show-all-btn">
            View All →
          </Link>
        </div>

        <div className="category-list">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.name}
              className="category-card"
              onClick={() => navigate(`/shop/category/${encodeURIComponent(cat.name)}`)}
            >
              <img src={cat.image} alt={cat.name} />
              <h3>{cat.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {(loadingFeatured || featured.length > 0) && (
        <section className="home-section home-featured-bg">
          <div className="section-header-row">
            <div>
              <p className="section-kicker">JUST LANDED</p>
              <h2>Featured Arrivals</h2>
            </div>
            <Link to="/shop" className="show-all-btn">
              Browse All Products →
            </Link>
          </div>

          {loadingFeatured ? (
            <p className="status-text">Loading featured styles...</p>
          ) : (
            <div className="products-grid">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="home-perks-strip">
        <div className="perk-card">
          <h4>Quality Fabrics</h4>
          <p>Breathable cottons, linens, and curated silhouettes built to last.</p>
        </div>
        <div className="perk-card">
          <h4>Free Shipping ₹999+</h4>
          <p>Complimentary pan-India delivery on orders above ₹999.</p>
        </div>
        <div className="perk-card">
          <h4>Easy 7-Day Returns</h4>
          <p>Hassle-free size exchanges and straightforward returns.</p>
        </div>
        <div className="perk-card">
          <h4>Instant Order Invoice</h4>
          <p>Track every order with real-time confirmation and invoice IDs.</p>
        </div>
      </section>
    </main>
  );
}

export default Home;
