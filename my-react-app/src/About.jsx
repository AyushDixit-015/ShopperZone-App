import { Link } from 'react-router-dom';

function About() {
  return (
    <section className="about-section">
      <div className="about-container">
        <p className="section-kicker">About ShopperZone</p>
        <h1 className="about-title">
          Your Style, Your Choice, Your Identity.
        </h1>
        <p className="about-lead">
          ShopperZone is an online clothing store built to bring everyday comfort and modern fashion together.
          From casual cotton essentials to seasonal collections for Men, Women, and Kids, we focus on quality
          fabrics, fair pricing, and a smooth shopping experience.
        </p>

        <div className="about-cards-grid">
          <div className="about-card">
            <h3>Quality Fabrics</h3>
            <p>Curated clothing crafted for all-day comfort, clean tailoring, and lasting durability.</p>
          </div>
          <div className="about-card">
            <h3>Easy Shopping</h3>
            <p>Filter by category, size, and price with a seamless cart, wishlist, and checkout flow.</p>
          </div>
          <div className="about-card">
            <h3>Fast Support</h3>
            <p>Dedicated customer support and transparent order tracking right from your account.</p>
          </div>
        </div>

        <Link to="/shop" className="shop-button">
          Explore Collection →
        </Link>
      </div>
    </section>
  );
}

export default About;
