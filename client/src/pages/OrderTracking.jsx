
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function OrderTracking() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentTime, setCurrentTime] = useState(Date.now())

  // Fetch order from permanent database through API
  useEffect(() => {
    let active = true

    const fetchOrder = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/orders/${orderId}`
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Order not found.')
        }

        if (active) {
          setOrder(data.order)
          setError('')
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load order.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchOrder()

    const polling = setInterval(fetchOrder, 3000)

    return () => {
      active = false
      clearInterval(polling)
    }
  }, [orderId])

  // Update countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const getRemainingTime = () => {
    if (!order?.estimatedReadyAt) return null

    const difference =
      new Date(order.estimatedReadyAt).getTime() - currentTime

    return Math.max(0, Math.ceil(difference / 1000))
  }

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`
  }

  if (loading) {
    return <main className="checkout-page"><h2>Loading your order...</h2></main>
  }

  if (error || !order) {
    return (
      <main className="checkout-page">
        <h2>Unable to track order</h2>
        <p>{error || 'Order not found.'}</p>
        <button onClick={() => navigate('/')}>Go Home</button>
      </main>
    )
  }

  const remainingTime = getRemainingTime()

  return (
    <div className="checkout-page">
      <main className="checkout-container">
        <section className="checkout-section success-section">

          <div className="success-icon">✓</div>

          <h1>Track Your Order</h1>
          <p>Order #{order.id}</p>

          <div className="checkout-table">
            Table {order.tableNumber}
          </div>

          <div className="live-tracking">
            <h2>Live Order Status</h2>

            <div className={`tracking-status ${order.status.toLowerCase()}`}>
              {order.status === 'New' && 'Waiting for restaurant confirmation'}
              {order.status === 'Accepted' && 'Your order has been accepted!'}
              {order.status === 'Ready' && 'Your order is ready!'}
            </div>

            <div className="tracking-steps">

              <div className="tracking-step completed">
                <span>✓</span>
                <div>
                  <strong>Order Placed</strong>
                  <p>Your order has been received.</p>
                </div>
              </div>

              <div className={`tracking-step ${
                order.status === 'Accepted' || order.status === 'Ready'
                  ? 'completed' : ''
              }`}>
                <span>2</span>
                <div>
                  <strong>Order Accepted</strong>
                  <p>
                    {order.status === 'New'
                      ? 'Waiting for restaurant confirmation.'
                      : 'Restaurant accepted your order.'}
                  </p>
                </div>
              </div>

              <div className={`tracking-step ${
                order.status === 'Accepted' ? 'completed' : ''
              }`}>
                <span>3</span>
                <div>
                  <strong>Preparing Your Food</strong>
                  <p>
                    {order.status === 'Accepted'
                      ? 'Your food is being prepared.'
                      : 'Preparation starts after acceptance.'}
                  </p>
                </div>
              </div>

              <div className={`tracking-step ${
                order.status === 'Ready' ? 'completed' : ''
              }`}>
                <span>4</span>
                <div>
                  <strong>Order Ready</strong>
                  <p>
                    {order.status === 'Ready'
                      ? 'Please collect your order.'
                      : 'We will notify you when ready.'}
                  </p>
                </div>
              </div>

            </div>

            {order.status === 'Accepted' && remainingTime !== null && (
              <div className="countdown-box">
                <p>Estimated time remaining</p>
                <h2>
                  {remainingTime === 0
                    ? 'Almost ready'
                    : formatTime(remainingTime)}
                </h2>
                <span>
                  Estimated preparation time: {order.estimatedTime} minutes
                </span>
              </div>
            )}

            {order.status === 'Ready' && (
              <div className="ready-notice">
                Your order is ready. Please collect it from the restaurant.
              </div>
            )}
          </div>

          <h3>Order Summary</h3>

          {order.items.map((item, index) => (
            <div className="checkout-item" key={index}>
              <span>{item.name} × {item.quantity}</span>
              <strong>₹{item.price * item.quantity}</strong>
            </div>
          ))}

          <div className="checkout-total grand-total">
            <span>Grand Total</span>
            <strong>₹{order.total}</strong>
          </div>

          <p className="payment-note">
            Payment will be made at the restaurant.
          </p>

          <button
            className="place-order-button"
            onClick={() =>
              navigate(`/menu/demo?table=${encodeURIComponent(order.tableNumber)}`)
            }
          >
            Back to Menu
          </button>

        </section>
      </main>
    </div>
  )
}

export default OrderTracking
