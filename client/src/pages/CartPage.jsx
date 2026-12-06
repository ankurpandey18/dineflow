import { useNavigate, useSearchParams } from 'react-router-dom'


import { useCart } from '../context/CartContext'
import { foodItems } from '../data/menuData'

import './CartPage.css'

function CartPage() {
  const navigate = useNavigate()

const [searchParams] = useSearchParams()
const tableNumber = searchParams.get('table') || 'Not assigned'



  const { cart, addItem, removeItem, totalItems } = useCart()

  const selectedItems = foodItems.filter(
    item => cart[item.id] > 0
  )

  const totalPrice = selectedItems.reduce(
    (sum, item) => sum + item.price * cart[item.id],
    0
  )

  return (
    <div className="cart-page">

      <header className="cart-header">
        <button onClick={() => navigate(-1)}>
          ← Back
        </button>

        <h1>Your Cart</h1>
      </header>

      <main className="cart-content">

        {selectedItems.length === 0 ? (
          <div className="empty-cart">
            <h2>Your cart is empty</h2>
            <p>Add some delicious food to get started.</p>

            <button onClick={() => navigate(-1)}>
              Explore Menu
            </button>
          </div>
        ) : (
          <>
            <h2>Order Summary</h2>


            <p>Ordering from Table {tableNumber}</p>

            {selectedItems.map(item => (
              <div className="cart-item" key={item.id}>

                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>₹{item.price} per item</p>
                </div>

                <div className="quantity-control">
                  <button onClick={() => removeItem(item.id)}>
                    -
                  </button>

                  <strong>{cart[item.id]}</strong>

                  <button onClick={() => addItem(item.id)}>
                    +
                  </button>
                </div>

                <strong>
                  ₹{item.price * cart[item.id]}
                </strong>

              </div>
            ))}

            <div className="cart-summary">
              <div>
                <span>Total Items</span>
                <strong>{totalItems}</strong>
              </div>

              <div>
                <span>Subtotal</span>
                <strong>₹{totalPrice}</strong>
              </div>

              <div className="grand-total">
                <span>Total Amount</span>
                <strong>₹{totalPrice}</strong>
              </div>

             <button
  className="checkout-button"
  onClick={() => navigate(`/checkout?table=${encodeURIComponent(tableNumber)}`)}
>
  Proceed to Checkout
</button>
            </div>
          </>
        )}

      </main>

    </div>
  )
}

export default CartPage
