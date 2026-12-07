import { Link } from 'react-router-dom'
import logo from '../assets/ShopperZone Logo.png'

function Navbar() {
  return (
    <nav className="navbar">

      <Link to="/" className="logo">
        <img src={logo} alt="ShopperZone Logo" />
      </Link>

      <div className="nav-right">

        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/shop">Shop</Link></li>
          <li><a href="#footer">Contact</a></li>
        </ul>

        <div className="nav-icons">
          <span className="nav-icon">🔍</span>
          <span className="nav-icon">👤</span>
          <span className="nav-icon">🛍️</span>
        </div>

      </div>

    </nav>
  )
}

export default Navbar