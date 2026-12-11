import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer" id="footer">

      <div className="footer-container">

        <div className="footer-brand">
          <h2>Shopper<span>Zone</span></h2>
          <p>Your style, your choice, your identity.</p>

          <h4>Keep in touch with us</h4>

          <div className="social-icons">
            <a href="#">Facebook</a>
            <a href="#">Instagram</a>
            <a href="#">YouTube</a>
            <a href="#">Pinterest</a>
          </div>
        </div>

        <div className="footer-column">
          <h3>Company</h3>
          <Link to="/about">About Us</Link>
          <a href="#">Blogs</a>
          <a href="#">Loyalty Points</a>
          <a href="#">Gift Cards</a>
        </div>

        <div className="footer-column">
          <h3>Policies</h3>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms & Conditions</a>
          <a href="#">FAQs</a>
        </div>

        <div className="footer-column">
          <h3>Help & Support</h3>
          <a href="#">Contact Us</a>
          <a href="#">Track Order</a>
          <a href="#">Payment Methods</a>
          <a href="#">Shipping Information</a>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 ShopperZone. All Rights Reserved.</p>
      </div>

    </footer>
  )
}

export default Footer