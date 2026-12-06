
import { useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'

import { useCart } from '../context/CartContext'
import { foodItems, categories } from '../data/menuData'

import './RestaurantMenu.css'

function RestaurantMenu() {
  const { restaurantSlug } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const tableNumber = searchParams.get('table') || 'Not assigned'

  const { cart, addItem, removeItem, totalItems } = useCart()

  const [activeCategory, setActiveCategory] = useState('All')

  const filteredItems = activeCategory === 'All'
    ? foodItems
    : foodItems.filter(item => item.category === activeCategory)

  const totalPrice = foodItems.reduce(
    (sum, item) => sum + item.price * (cart[item.id] || 0),
    0
  )

  return (
    <div className="menu-page">

      <header className="menu-header">
        <h1>{restaurantSlug.replaceAll('-', ' ')}</h1>
        <p>Welcome! Explore our delicious menu.</p>
      </header>

      <main className="menu-content">

        <div className="menu-info">
          <div>
            <h2>Our Menu</h2>
            <p>Freshly prepared, just for you.</p>
          </div>

          <div className="table-label">
            Table {tableNumber}
          </div>
        </div>

        <div className="category-list">
          {categories.map(category => (
            <button
              key={category}
              className={`category-button ${
                activeCategory === category ? 'active' : ''
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="menu-grid">
          {filteredItems.map(item => (
            <div className="food-card" key={item.id}>

              <div className="food-details">
                <h3>{item.name}</h3>
                <p>{item.description}</p>

                <div className="food-price">
                  ₹{item.price}
                </div>

                {(cart[item.id] || 0) === 0 ? (
                  <button
                    className="add-button"
                    onClick={() => addItem(item.id)}
                  >
                    ADD +
                  </button>
                ) : (
                  <div className="quantity-control">
                    <button onClick={() => removeItem(item.id)}>
                      -
                    </button>

                    <strong>{cart[item.id]}</strong>

                    <button onClick={() => addItem(item.id)}>
                      +
                    </button>
                  </div>
                )}
              </div>

              <img
                src={item.image}
                alt={item.name}
                className="food-image"
              />

            </div>
          ))}
        </div>

      </main>

      {totalItems > 0 && (
        <div className="cart-bar">
          <div>
            <strong>{totalItems} Items</strong>
            <br />
            ₹{totalPrice}
          </div>

          <button onClick={() => navigate(`/cart?table=${encodeURIComponent(tableNumber)}`)}>
            View Cart
          </button>
        </div>
      )}

    </div>
  )
}

export default RestaurantMenu
