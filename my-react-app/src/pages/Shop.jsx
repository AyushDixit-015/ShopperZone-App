import { useEffect, useState } from 'react';
import womenImage from '../assets/categories/Women fashion.jpg';
import menImage from '../assets/categories/Men fashion.jpg';
import kidsImage from '../assets/categories/Kids fashion.jpg';
import shoesImage from '../assets/categories/Shoes.jpg';
import handbagsImage from '../assets/categories/Handbags.jpg';
import accessoriesImage from '../assets/categories/Accessories.jpg';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3500';

const CATEGORY_ALIASES = {
  "women's fashion": ["women's fashion", 'womens fashion', 'women', 'female'],
  "men's fashion": ["men's fashion", 'mens fashion', 'men', 'male'],
  "kids' fashion": ["kids' fashion", 'kids fashion', 'kids', 'kid', 'children'],
  shoes: ['shoes', 'shoe', 'footwear'],
  handbags: ['handbags', 'handbag', 'bags', 'bag'],
  accessories: ['accessories', 'accessory'],
};

function normalizeCat(val = '') {
  return val
    .toLowerCase()
    .replace(/['’]s/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function getCategoryGroup(rawCat = '') {
  const c = normalizeCat(rawCat);
  if (!c) return '';

  // Pehle women check karein (kyunki "women" me "men" aata hai)
  if (
    c === 'women' ||
    c === 'women fashion' ||
    c === 'womens' ||
    c.startsWith('women ') ||
    c.includes('female') ||
    c.includes('ladies')
  ) {
    return 'women';
  }

  if (
    c === 'men' ||
    c === 'men fashion' ||
    c === 'mens' ||
    c.startsWith('men ') ||
    c.includes('male')
  ) {
    return 'men';
  }

  if (
    c === 'kids' ||
    c === 'kid' ||
    c === 'kids fashion' ||
    c.includes('kid') ||
    c.includes('child') ||
    c.includes('boy') ||
    c.includes('girl')
  ) {
    return 'kids';
  }

  if (
    c === 'shoes' ||
    c === 'shoe' ||
    c.includes('shoe') ||
    c.includes('footwear') ||
    c.includes('sneaker')
  ) {
    return 'shoes';
  }

  if (
    c === 'handbags' ||
    c === 'handbag' ||
    c.includes('bag') ||
    c.includes('purse') ||
    c.includes('tote')
  ) {
    return 'handbags';
  }

  if (
    c === 'accessories' ||
    c === 'accessory' ||
    c.includes('accessor') ||
    c.includes('jewel') ||
    c.includes('watch') ||
    c.includes('belt')
  ) {
    return 'accessories';
  }

  return c;
}

function matchesSelectedCategory(productCategory, selectedCategory) {
  if (!selectedCategory) return true;
  const prodGroup = getCategoryGroup(productCategory);
  const selGroup = getCategoryGroup(selectedCategory);

  if (prodGroup && selGroup) {
    return prodGroup === selGroup;
  }

  return normalizeCat(productCategory) === normalizeCat(selectedCategory);
}

function getCardImageByCategory(product) {
  if (product.imageUrl && product.imageUrl.trim() !== '') {
    return product.imageUrl;
  }

  const prodCat = (product.category || '').trim().toLowerCase();

  if (prodCat.includes('women')) return womenImage;
  if (prodCat.includes('men') && !prodCat.includes('women')) return menImage;
  if (prodCat.includes('kid') || prodCat.includes('child')) return kidsImage;
  if (prodCat.includes('shoe') || prodCat.includes('foot')) return shoesImage;
  if (prodCat.includes('bag') || prodCat.includes('handbag')) return handbagsImage;
  if (prodCat.includes('accessor')) return accessoriesImage;

  return menImage;
}

function Shop() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = [
    { name: "Women's Fashion", image: womenImage },
    { name: "Men's Fashion", image: menImage },
    { name: "Kids' Fashion", image: kidsImage },
    { name: 'Shoes', image: shoesImage },
    { name: 'Handbags', image: handbagsImage },
    { name: 'Accessories', image: accessoriesImage },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_BASE}/api/products`);
        if (!res.ok) {
          throw new Error(`Failed to load products (Status: ${res.status})`);
        }
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : data.products || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((item) =>
    matchesSelectedCategory(item.category, selectedCategory)
  );

  return (
    <section className="categories">
      <h1>Explore Our Collection</h1>
      <p>Find your favourite style at ShopperZone</p>

      <div className="category-list">
        {categories.map((category) => (
          <div
            className={`category-card ${
              selectedCategory === category.name ? 'active' : ''
            }`}
            key={category.name}
            onClick={() =>
              setSelectedCategory((prev) =>
                prev === category.name ? '' : category.name
              )
            }
          >
            <img src={category.image} alt={category.name} />
            <h3>{category.name}</h3>
          </div>
        ))}
      </div>

      <div className="products-section">
        <div className="products-header">
          <h2>
            {selectedCategory ? `${selectedCategory} Products` : 'All Products'}
          </h2>
          {selectedCategory && (
            <button
              type="button"
              className="show-all-btn"
              onClick={() => setSelectedCategory('')}
            >
              Show All
            </button>
          )}
        </div>

        {loading && <p className="status-text">Loading products...</p>}
        {error && <p className="status-text error-text">{error}</p>}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="status-text">No products found in this selection.</p>
        )}

        <div className="products-grid">
          {filteredProducts.map((product) => {
            const imgSrc = getCardImageByCategory(product, categories);
            const sizesText = Array.isArray(product.sizes)
              ? product.sizes.join(', ')
              : product.sizes;

            return (
              <div className="product-card" key={product._id}>
                <div className="product-img-wrap">
                  <img
                    src={imgSrc}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.src = menImage;
                    }}
                  />
                </div>
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p className="product-meta">Color: {product.color}</p>
                  <p className="product-meta">Sizes: {sizesText}</p>
                  <p className="product-meta">Stock: {product.stock}</p>
                  <div className="product-footer">
                    <span className="product-price">₹{product.price}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Shop;