import womenImage from '../assets/categories/Women fashion.jpg';
import menImage from '../assets/categories/Men fashion.jpg';
import kidsImage from '../assets/categories/Kids fashion.jpg';
import shoesImage from '../assets/categories/Shoes.jpg';
import handbagsImage from '../assets/categories/Handbags.jpg';
import accessoriesImage from '../assets/categories/Accessories.jpg';

export const API_BASE = import.meta.env.VITE_API_URL || 'https://shopperzone-app.vercel.app';

export const CATEGORIES = [
  { name: "Women's Fashion", slug: 'women', image: womenImage },
  { name: "Men's Fashion", slug: 'men', image: menImage },
  { name: "Kids' Fashion", slug: 'kids', image: kidsImage },
  { name: 'Shoes', slug: 'shoes', image: shoesImage },
  { name: 'Handbags', slug: 'handbags', image: handbagsImage },
  { name: 'Accessories', slug: 'accessories', image: accessoriesImage },
];

export function normalizeCat(val = '') {
  return String(val)
    .toLowerCase()
    .replace(/['’]s/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function normalizeSearchText(val = '') {
  return String(val)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}


export function getCategoryGroup(rawCat = '') {
  const c = normalizeCat(rawCat);
  if (!c) return '';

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

export function matchesSelectedCategory(productCategory, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All') return true;
  const prodGroup = getCategoryGroup(productCategory);
  const selGroup = getCategoryGroup(selectedCategory);

  if (prodGroup && selGroup) {
    return prodGroup === selGroup;
  }

  return normalizeCat(productCategory) === normalizeCat(selectedCategory);
}

export function getCategoryFallbackImage(category = '') {
  const group = getCategoryGroup(category);
  const found = CATEGORIES.find((cat) => cat.slug === group);
  return found ? found.image : womenImage;
}

export function getProductImage(product = {}) {
  const raw =
    product.imageUrl ||
    product.image ||
    (Array.isArray(product.images) ? product.images[0] : '');

  if (typeof raw === 'string' && raw.trim() !== '') {
    return raw.trim();
  }

  return getCategoryFallbackImage(product.category);
}

export function getWishlist() {
  try {
    const parsed = JSON.parse(localStorage.getItem('shopperWishlist'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isWishlisted(productId) {
  if (!productId) return false;
  return getWishlist().some((item) => (item._id || item.id) === productId);
}

export function toggleWishlistItem(product) {
  const id = product?._id || product?.id;
  if (!id) return [];
  const current = getWishlist();
  const exists = current.some((item) => (item._id || item.id) === id);
  const updated = exists
    ? current.filter((item) => (item._id || item.id) !== id)
    : [...current, product];
  localStorage.setItem('shopperWishlist', JSON.stringify(updated));
  window.dispatchEvent(new Event('wishlistUpdated'));
  return updated;
}
