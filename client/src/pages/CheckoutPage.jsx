
import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { useCart } from '../context/CartContext'
import { foodItems } from '../data/menuData'

import './CheckoutPage.css'

function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const tableNumber = searchParams.get('table') || 'Not assigned'

  const { cart, totalItems, clearCart } = useCart()

  const [loading, setLoading] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)
  const [error, setError] = useState('')
  const [currentTime, setCurrentTime] = useState(Date.now())

  const selectedItems = foodItems.filter(
    item => cart[item.id] > 0
  )

  const totalPrice = selectedItems.reduce(
    (sum, item) => sum + item.price * cart[item.id],
    0
  )

  // Automatically update the countdown every second
  useEffect(() => {
    if (!placedOrder) return

    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [placedOrder?.id])

  // Fetch updated order status every 3 seconds
  useEffect(() => {
    if (!placedOrder?.id) return

    let active = true

    const fetchOrderStatus = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/orders/${placedOrder.id}`
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to track order.')
        }

        if (active) {
          setPlacedOrder(data.order)
        }
      } catch (err) {
        if (active) {
          setError('Unable to refresh order status. Retrying...')
        }
      }
    }

    const interval = setInterval(fetchOrderStatus, 3000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [placedOrder?.id])

  const handlePlaceOrder = async () => {
    if (totalItems === 0 || loading) return

    setLoading(true)
    setError('')

    const orderData = {
      tableNumber,
      items: selectedItems.map(item => ({
        name: item.name,
        price: item.price,
        quantity: cart[item.id]
      }))
    }

    try {
      const response = await fetch(
        'http://localhost:5001/api/orders',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to place order.')
      }

      setPlacedOrder(data.order)
      setCurrentTime(Date.now())
      clearCart()

    } catch (err) {
      setError(
        err.message || 'Unable to connect to restaurant. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getRemainingTime = () => {
    if (!placedOrder?.estimatedReadyAt) return null

    const difference =
      new Date(placedOrder.estimatedReadyAt).getTime() - currentTime

    return Math.max(0, Math.ceil(difference / 1000))
  }

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`
  }

  if (placedOrder) {
    const remainingTime = getRemainingTime()

    return (
      <div className="checkout-page">
        <main className="checkout-container">
          <section className="checkout-section success-section">

            <div className="success-icon">✓</div>

            <h1>Order Placed Successfully!</h1>

            <p>Your order is being tracked in real time.</p>

            <div className="checkout-table">
              Table {placedOrder.tableNumber}
            </div>

            <h3>Order ID</h3>
            <p>{placedOrder.id}</p>

            <h3>Order Total</h3>
            <h2>₹{placedOrder.total}</h2>

            <div className="live-tracking">
              <h2>Live Order Status</h2>

              <div className={`tracking-status ${placedOrder.status.toLowerCase()}`}>
                {placedOrder.status === 'New' && 'Waiting for restaurant confirmation'}
                {placedOrder.status === 'Accepted' && 'Your order has been accepted!'}
                {placedOrder.status === 'Ready' && 'Your order is ready!'}
              </div>

              <div className="tracking-steps">
                <div className="tracking-step completed">
                  <span>✓</span>
                  <div>
                    <strong>Order Placed</strong>
                    <p>Restaurant received your order.</p>
                  </div>
                </div>

                <div className={`tracking-step ${
                  placedOrder.status === 'Accepted' ||
                  placedOrder.status === 'Ready' ? 'completed' : ''
                }`}>
                  <span>2</span>
                  <div>
                    <strong>Order Accepted</strong>
                    <p>
                      {placedOrder.status === 'New'
                        ? 'Waiting for restaurant confirmation.'
                        : 'Restaurant accepted your order.'}
                    </p>
                  </div>
                </div>

                <div className={`tracking-step ${
                  placedOrder.status === 'Accepted' ? 'completed' : ''
                }`}>
                  <span>3</span>
                  <div>
                    <strong>Preparing Your Food</strong>
                    <p>
                      {placedOrder.status === 'Accepted'
                        ? 'Your food is being prepared.'
                        : 'Preparation starts after acceptance.'}
                    </p>
                  </div>
                </div>

                <div className={`tracking-step ${
                  placedOrder.status === 'Ready' ? 'completed' : ''
                }`}>
                  <span>4</span>
                  <div>
                    <strong>Order Ready</strong>
                    <p>
                      {placedOrder.status === 'Ready'
                        ? 'Please collect your order.'
                        : 'We will notify you when ready.'}
                    </p>
                  </div>
                </div>
              </div>

              {placedOrder.status === 'Accepted' && remainingTime !== null && (
                <div className="countdown-box">
                  <p>Estimated time remaining</p>

                  <h2>
                    {remainingTime === 0
                      ? 'Almost ready'
                      : formatTime(remainingTime)}
                  </h2>

                  <span>
                    Estimated preparation time: {placedOrder.estimatedTime} minutes
                  </span>
                </div>
              )}

              {placedOrder.status === 'Ready' && (
                <div className="ready-notice">
                  Your order is ready. Please collect it from the restaurant.
                </div>
              )}
            </div>

            {error && <p className="checkout-error">{error}</p>}

            <p>Payment will be made at the restaurant.</p>

            <button
              className="place-order-button"
              onClick={() =>
                navigate(`/menu/demo?table=${encodeURIComponent(tableNumber)}`)
              }
            >
              Back to Menu
            </button>

          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="checkout-page">

      <header className="checkout-header">
        <button
          onClick={() =>
            navigate(`/cart?table=${encodeURIComponent(tableNumber)}`)
          }
        >
          ← Back to Cart
        </button>

        <h1>Confirm Your Order</h1>
        <p>Please review your order before placing it.</p>
      </header>

      <main className="checkout-container">

        <section className="checkout-section">

          <h2>Order Summary</h2>

          <div className="checkout-table">
            Table {tableNumber}
          </div>

          {selectedItems.map(item => (
            <div className="checkout-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>₹{item.price} × {cart[item.id]}</p>
              </div>

              <strong>
                ₹{item.price * cart[item.id]}
              </strong>
            </div>
          ))}

          <div className="checkout-total">
            <span>Total Items</span>
            <strong>{totalItems}</strong>
          </div>

          <div className="checkout-total grand-total">
            <span>Grand Total</span>
            <strong>₹{totalPrice}</strong>
          </div>

          <p className="payment-note">
            Payment will be made directly at the restaurant.
          </p>

        </section>

        {error && (
          <div className="checkout-error">
            {error}
          </div>
        )}

        <button
          className="place-order-button"
          onClick={handlePlaceOrder}
          disabled={totalItems === 0 || loading}
        >
          {loading ? 'Placing Order...' : `Place Order · ₹${totalPrice}`}
        </button>

      </main>
    </div>
  )
}

export default CheckoutPage
