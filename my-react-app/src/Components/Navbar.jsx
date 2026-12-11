import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/ShopperZone Logo.png'

function Navbar() {
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const syncUser = () => {
      try {
        const storedUser = localStorage.getItem('user')
        setUser(storedUser ? JSON.parse(storedUser) : null)
      } catch {
        setUser(null)
      }
    }

    syncUser()
    window.addEventListener('storage', syncUser)
    return () => window.removeEventListener('storage', syncUser)
  }, [])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop')
    setShowSearch(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <img src={logo} alt="ShopperZone Logo" />
      </Link>

      <div className="nav-right">
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/shop">Shop</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><a href="#footer">Contact</a></li>
        </ul>

        <div className="nav-icons">
          <button
            type="button"
            className="nav-icon-btn"
            aria-label="Search products"
            onClick={() => setShowSearch((prev) => !prev)}
          >
            🔍
          </button>

          {user ? (
            <div className="nav-user-group">
              <Link
                to="/login"
                className="nav-icon-btn nav-user-link"
                title="Account"
              >
                👤 <span>{user.first_name || 'Account'}</span>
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
              className="nav-icon-btn"
              aria-label="Login"
              title="Login"
            >
              👤
            </Link>
          )}

          <Link
            to="/cart"
            className="nav-icon-btn"
            aria-label="Shopping Cart"
            title="Cart"
          >
            🛍️
          </Link>
        </div>

        {showSearch && (
          <form onSubmit={handleSearchSubmit} className="nav-search-form">
            <input
              type="text"
              placeholder="Search shirts, bags, shoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button type="submit">Go</button>
          </form>
        )}
      </div>
    </nav>
  )
}

export default Navbar