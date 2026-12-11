import React from 'react';
import { Link } from 'react-router-dom';

function About() {
  return (
    <div style={{ backgroundColor: '#f7f4ef', color: '#3b2a1e', padding: '60px 20px', minHeight: '60vh' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
        <p style={{ letterSpacing: '2px', fontSize: '13px', color: '#8c6d53', textTransform: 'uppercase' }}>
          About ShopperZone
        </p>
        <h1 style={{ fontSize: '36px', margin: '10px 0 20px', color: '#3b2a1e' }}>
          Your Style, Your Choice, Your Identity.
        </h1>
        <p style={{ fontSize: '16px', lineHeight: '1.7', color: '#5c4636', marginBottom: '35px' }}>
          ShopperZone is an online clothing store built to bring everyday comfort and modern fashion together.
          From casual cotton essentials to seasonal collections for Men, Women, and Kids, we focus on quality
          fabrics, fair pricing, and a smooth shopping experience.
        </p>

        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '40px' }}>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '10px', flex: '1 1 220px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginBottom: '8px' }}>Quality Fabrics</h3>
            <p style={{ fontSize: '14px', color: '#6b5344' }}>Curated clothing crafted for comfort and durability.</p>
          </div>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '10px', flex: '1 1 220px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginBottom: '8px' }}>Easy Shopping</h3>
            <p style={{ fontSize: '14px', color: '#6b5344' }}>Filter by category, size, and color with a seamless cart & checkout.</p>
          </div>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '10px', flex: '1 1 220px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ marginBottom: '8px' }}>Fast Support</h3>
            <p style={{ fontSize: '14px', color: '#6b5344' }}>Dedicated customer support and transparent order tracking.</p>
          </div>
        </div>

        <Link
          to="/shop"
          style={{
            backgroundColor: '#4e3629',
            color: '#fff',
            padding: '12px 28px',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: '500',
          }}
        >
          Explore Collection →
        </Link>
      </div>
    </div>
  );
}

export default About;