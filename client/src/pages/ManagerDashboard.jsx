
import { useEffect, useState } from 'react'
import './ManagerDashboard.css'

function ManagerDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [preparationTimes, setPreparationTimes] = useState({})

  const fetchOrders = async () => {
    try {
      setError('')

      const response = await fetch('http://localhost:5001/api/orders')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load orders')
      }

      setOrders(data.orders || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()

    const interval = setInterval(fetchOrders, 10000)

    return () => clearInterval(interval)
  }, [])

  const updateOrder = async (id, status) => {
    try {
      const payload = { status }

      if (status === 'Accepted') {
        payload.estimatedTime = Number(preparationTimes[id] || 20)
      }

      const response = await fetch(
        `http://localhost:5001/api/orders/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update order')
      }

      await fetchOrders()
    } catch (err) {
      setError(err.message)
    }
  }

  const newOrders = orders.filter(order => order.status === 'New')
  const acceptedOrders = orders.filter(order => order.status === 'Accepted')
  const readyOrders = orders.filter(order => order.status === 'Ready')

  if (loading) {
    return <div className="manager-page">Loading orders...</div>
  }

  return (
    <div className="manager-page">
      <header className="manager-header">
        <div>
          <h1>DineFlow Manager</h1>
          <p>Restaurant Order Management</p>
        </div>

        <button onClick={fetchOrders}>Refresh Orders</button>
      </header>

      {error && <p className="manager-error">{error}</p>}

      <section className="manager-stats">
        <div>
          <span>New Orders</span>
          <h2>{newOrders.length}</h2>
        </div>

        <div>
          <span>Preparing</span>
          <h2>{acceptedOrders.length}</h2>
        </div>

        <div>
          <span>Ready</span>
          <h2>{readyOrders.length}</h2>
        </div>
      </section>

      <section className="orders-section">
        <h2>Incoming Orders</h2>

        {orders.length === 0 ? (
          <p className="empty-orders">No orders received yet.</p>
        ) : (
          <div className="orders-grid">
            {orders.map(order => (
              <article className="order-card" key={order.id}>
                <div className="order-top">
                  <div>
                    <h3>Order #{order.id.slice(-6)}</h3>
                    <p>Table {order.tableNumber}</p>
                  </div>

                  <span className={`order-status ${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>

                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div className="order-item" key={index}>
                      <span>{item.name} × {item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="order-total">
                  <span>Total</span>
                  <strong>₹{order.total}</strong>
                </div>

                {order.status === 'New' && (
                  <div className="order-actions">
                    <label>
                      Preparation time (minutes)
                      <input
                        type="number"
                        min="1"
                        max="240"
                        value={preparationTimes[order.id] ?? 20}
                        onChange={event =>
                          setPreparationTimes({
                            ...preparationTimes,
                            [order.id]: event.target.value
                          })
                        }
                      />
                    </label>

                    <button
                      onClick={() => updateOrder(order.id, 'Accepted')}
                    >
                      Accept Order
                    </button>
                  </div>
                )}

                {order.status === 'Accepted' && (
                  <div className="order-actions">
                    <p>
                      Estimated preparation time: {order.estimatedTime} minutes
                    </p>

                    <button onClick={() => updateOrder(order.id, 'Ready')}>
                      Mark as Ready
                    </button>
                  </div>
                )}

                {order.status === 'Ready' && (
                  <p className="ready-message">Order is ready!</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ManagerDashboard
