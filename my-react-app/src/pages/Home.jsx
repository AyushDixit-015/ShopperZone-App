import { Link } from 'react-router-dom'

import mainBackground from '../assets/Hero/Main background.jpg'
import footwear from '../assets/Hero/Footwear.jpg'
import bag from '../assets/Hero/Bag.jpg'
import closeup from '../assets/Hero/Closeup.jpg'
import fabric from '../assets/Hero/Fabric.jpg'

function Home() {
  return (
    <main>

      <section className="hero-section">

        {/* Decorative background texture */}
        <div
          className="hero-texture"
          style={{ backgroundImage: `url(${fabric})` }}
        ></div>

        {/* Left side content */}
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

          <Link to="/shop" className="shop-button">
            Explore Collection →
          </Link>

          <p className="hero-note">
            STYLE IS A WAY TO SAY WHO YOU ARE.
          </p>

        </div>

        {/* Right side fashion collage */}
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

    </main>
  )
}

export default Home