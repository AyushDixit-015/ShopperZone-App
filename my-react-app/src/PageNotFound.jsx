import { Link } from 'react-router-dom';

function PageNotFound() {
  return (
    <section className="not-found-section">
      <div className="not-found-card">
        <p className="section-kicker">404 — PAGE NOT FOUND</p>
        <h1>Looks like this outfit isn&apos;t in stock.</h1>
        <p>
          The page you are looking for might have been moved or doesn&apos;t exist.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="shop-button">
            Back to Home
          </Link>
          <Link to="/shop" className="secondary-action-btn">
            Explore Shop
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PageNotFound;
