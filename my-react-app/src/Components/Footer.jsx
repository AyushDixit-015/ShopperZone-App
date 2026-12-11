import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2>Shopper<span>Zone</span></h2>
          <p>Your style, your choice, your identity.</p>

          <h4>Curated Fashion, Everyday Comfort</h4>
          <p className="footer-contact-note">
            Questions? Reach us at support@shopperzone.in
          </p>
        </div>

        <div className="footer-column">
          <h3>Shop</h3>
          <Link to="/shop">All Collections</Link>
          <Link to="/shop/category/Women's%20Fashion">Women&apos;s Fashion</Link>
          <Link to="/shop/category/Men's%20Fashion">Men&apos;s Fashion</Link>
          <Link to="/shop/category/Kids'%20Fashion">Kids&apos; Fashion</Link>
        </div>

        <div className="footer-column">
          <h3>Account</h3>
          <Link to="/dashboard">My Profile</Link>
          <Link to="/dashboard?tab=orders">My Orders</Link>
          <Link to="/dashboard?tab=wishlist">Wishlist</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>

        <div className="footer-column">
          <h3>Company</h3>
          <Link to="/about">About Us</Link>
          <Link to="/checkout">Checkout</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Create Account</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 ShopperZone. All Rights Reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
