
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const db = require('./database')

const app = express()

app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 5001

// Convert database row into API order object
function formatOrder(row) {
  if (!row) return null

  return {
    id: row.id,
    tableNumber: row.table_number,
    items: JSON.parse(row.items),
    total: row.total,
    status: row.status,
    estimatedTime: row.estimated_time,
    acceptedAt: row.accepted_at,
    estimatedReadyAt: row.estimated_ready_at,
    readyAt: row.ready_at,
    createdAt: row.created_at
  }
}

// Home route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'DineFlow backend is running!'
  })
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    message: 'DineFlow API is healthy'
  })
})

// Create new order
app.post('/api/orders', (req, res) => {
  const { tableNumber, items } = req.body

  if (!tableNumber || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Table number and order items are required.'
    })
  }

  const validItems = items.every(item =>
    item.name &&
    Number.isFinite(item.price) &&
    item.price > 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  )

  if (!validItems) {
    return res.status(400).json({
      success: false,
      message: 'Invalid order items.'
    })
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const newOrder = {
    id: Date.now().toString(),
    tableNumber: String(tableNumber),
    items,
    total,
    status: 'New',
    estimatedTime: null,
    acceptedAt: null,
    estimatedReadyAt: null,
    readyAt: null,
    createdAt: new Date().toISOString()
  }

  db.prepare(`
    INSERT INTO orders (
      id,
      table_number,
      items,
      total,
      status,
      estimated_time,
      accepted_at,
      estimated_ready_at,
      ready_at,
      created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    newOrder.id,
    newOrder.tableNumber,
    JSON.stringify(newOrder.items),
    newOrder.total,
    newOrder.status,
    null,
    null,
    null,
    null,
    newOrder.createdAt
  )

  return res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order: newOrder
  })
})

// Get all orders for manager
app.get('/api/orders', (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM orders
    ORDER BY created_at DESC
  `).all()

  const orders = rows.map(formatOrder)

  res.json({
    success: true,
    count: orders.length,
    orders
  })
})

// Get single order for customer tracking
app.get('/api/orders/:id', (req, res) => {
  const row = db.prepare(`
    SELECT * FROM orders WHERE id = ?
  `).get(req.params.id)

  if (!row) {
    return res.status(404).json({
      success: false,
      message: 'Order not found.'
    })
  }

  return res.json({
    success: true,
    order: formatOrder(row)
  })
})

// Update order status
app.patch('/api/orders/:id', (req, res) => {
  const { id } = req.params
  const { status, estimatedTime } = req.body

  const row = db.prepare(`
    SELECT * FROM orders WHERE id = ?
  `).get(id)

  if (!row) {
    return res.status(404).json({
      success: false,
      message: 'Order not found.'
    })
  }

  let updatedStatus
  let updatedEstimatedTime = row.estimated_time
  let acceptedAt = row.accepted_at
  let estimatedReadyAt = row.estimated_ready_at
  let readyAt = row.ready_at

  if (status === 'Accepted') {
    if (
      !Number.isInteger(estimatedTime) ||
      estimatedTime < 1 ||
      estimatedTime > 240
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid preparation time.'
      })
    }

    if (row.status !== 'New') {
      return res.status(400).json({
        success: false,
        message: 'Only new orders can be accepted.'
      })
    }

    updatedStatus = 'Accepted'
    updatedEstimatedTime = estimatedTime
    acceptedAt = new Date().toISOString()

    estimatedReadyAt = new Date(
      Date.now() + estimatedTime * 60 * 1000
    ).toISOString()

  } else if (status === 'Ready') {
    if (row.status !== 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted orders can be marked as ready.'
      })
    }

    updatedStatus = 'Ready'
    readyAt = new Date().toISOString()

  } else {
    return res.status(400).json({
      success: false,
      message: 'Invalid order status.'
    })
  }

  db.prepare(`
    UPDATE orders
    SET
      status = ?,
      estimated_time = ?,
      accepted_at = ?,
      estimated_ready_at = ?,
      ready_at = ?
    WHERE id = ?
  `).run(
    updatedStatus,
    updatedEstimatedTime,
    acceptedAt,
    estimatedReadyAt,
    readyAt,
    id
  )

  const updatedRow = db.prepare(`
    SELECT * FROM orders WHERE id = ?
  `).get(id)

  return res.json({
    success: true,
    message: 'Order updated successfully!',
    order: formatOrder(updatedRow)
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`DineFlow server running on port ${PORT}`)
})
