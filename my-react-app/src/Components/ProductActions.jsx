import { useState } from 'react'

function ProductActions({ product }) {
  const [added, setAdded] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('shopperCart')) || []

    cart.push(product)

    localStorage.setItem('shopperCart', JSON.stringify(cart))

    setAdded(true)

    setTimeout(() => {
      setAdded(false)
    }, 1500)
  }

  const toggleWishlist = () => {
    const wishlist =
      JSON.parse(localStorage.getItem('shopperWishlist')) || []

    const exists = wishlist.some(item => item.id === product.id)

    let updatedWishlist

    if (exists) {
      updatedWishlist = wishlist.filter(item => item.id !== product.id)
      setWishlisted(false)
    } else {
      updatedWishlist = [...wishlist, product]
      setWishlisted(true)
    }

    localStorage.setItem(
      'shopperWishlist',
      JSON.stringify(updatedWishlist)
    )
  }

  return (
    <div className="product-actions">

      <button
        className="wishlist-button"
        onClick={toggleWishlist}
        aria-label="Add to wishlist"
      >
        {wishlisted ? '♥' : '♡'}
      </button>

      <button
        className="add-cart-button"
        onClick={addToCart}
      >
        {added ? 'Added ✓' : 'Add to Cart'}
      </button>

    </div>
  )
}

export default ProductActions