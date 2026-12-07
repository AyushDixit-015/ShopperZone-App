import womenImage from '../assets/categories/Women fashion.jpg'
import menImage from '../assets/categories/Men fashion.jpg'
import kidsImage from '../assets/categories/Kids fashion.jpg'
import shoesImage from '../assets/categories/Shoes.jpg'
import handbagsImage from '../assets/categories/Handbags.jpg'
import accessoriesImage from '../assets/categories/Accessories.jpg'

function Shop() {

  const categories = [
    { name: "Women's Fashion", image: womenImage },
    { name: "Men's Fashion", image: menImage },
    { name: "Kids' Fashion", image: kidsImage },
    { name: "Shoes", image: shoesImage },
    { name: "Handbags", image: handbagsImage },
    { name: "Accessories", image: accessoriesImage }
  ]

  return (
    <section className="categories">

      <h1>Explore Our Collection</h1>

      <p>Find your favourite style at ShopperZone</p>

      <div className="category-list">

        {categories.map((category) => (

          <div className="category-card" key={category.name}>

            <img src={category.image} alt={category.name} />

            <h3>{category.name}</h3>

          </div>

        ))}

      </div>

    </section>
  )
}

export default Shop