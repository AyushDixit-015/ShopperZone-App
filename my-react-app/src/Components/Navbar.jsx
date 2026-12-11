import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../assets/ShopperZone Logo.png';
import { API_BASE, getWishlist } from '../utils/storeHelpers';

function Navbar() {
  const [showSearch, setShowSearch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(() => getWishlist().length);
  const navigate = useNavigate();

  const fetchCartCount = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCartCount(0);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        if (res.status === 401) setCartCount(0);
        return;
      }
      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : [];
      const totalQty = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
      setCartCount(totalQty);
    } catch {
      // Backend offline; keep existing count
    }
  }, []);

  useEffect(() => {
    const syncUser = () => {
      try {
        const storedUser = localStorage.getItem('user');
        setUser(storedUser ? JSON.parse(storedUser) : null);
      } catch {
        setUser(null);
      }
      fetchCartCount();
    };

    const syncWishlist = () => setWishlistCount(getWishlist().length);

    syncUser();
    syncWishlist();

    window.addEventListener('storage', syncUser);
    window.addEventListener('cartUpdated', fetchCartCount);
    window.addEventListener('wishlistUpdated', syncWishlist);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('cartUpdated', fetchCartCount);
      window.removeEventListener('wishlistUpdated', syncWishlist);
    };
  }, [fetchCartCount]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
    setShowSearch(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCartCount(0);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <Link to="/" className="logo" onClick={() => setMobileMenuOpen(false)}>
          <img src={logo} alt="ShopperZone Logo" />
        </Link>

        <button
          type="button"
          className="nav-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {mobileMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>

        <div className={`nav-right ${mobileMenuOpen ? 'open' : ''}`}>
          <ul className="nav-links" onClick={() => setMobileMenuOpen(false)}>
            <li><NavLink to="/" end>Home</NavLink></li>
            <li><NavLink to="/shop">Shop</NavLink></li>
            <li><NavLink to="/about">About</NavLink></li>
            {user && <li><NavLink to="/dashboard?tab=orders">Orders</NavLink></li>}
            <li><a href="#footer">Contact</a></li>
          </ul>

          <div className="nav-icons">
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Search products"
              title="Search products"
              onClick={() => setShowSearch((prev) => !prev)}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            <Link
              to="/dashboard?tab=wishlist"
              className="nav-icon-btn nav-badge-wrap"
              aria-label="Wishlist"
              title="Wishlist"
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </Link>

            <Link
              to="/cart"
              className="nav-icon-btn nav-badge-wrap"
              aria-label="Shopping Cart"
              title="Shopping Cart"
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="nav-user-group">
                <Link
                  to="/dashboard"
                  className="nav-icon-btn nav-user-link"
                  title="My Account & Orders"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <span>{user.first_name || 'Account'}</span>
                </Link>
                <button
                  type="button"
                  className="nav-logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="nav-login-pill"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {showSearch && (
        <div className="nav-search-bar">
          <form onSubmit={handleSearchSubmit} className="nav-search-form">
            <input
              type="text"
              placeholder="Search shirts, jackets, dresses, bags, shoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button type="submit" className="nav-search-submit">Search</button>
            <button
              type="button"
              className="nav-search-close"
              aria-label="Close search"
              onClick={() => setShowSearch(false)}
            >
              ✕
            </button>
          </form>
        </div>
      )}
    </header>
  );
}

export default Navbar;
