import './App.css'
import { Routes, Route } from 'react-router-dom'

import OrderTracking from './pages/OrderTracking'

import ManagerDashboard from './pages/ManagerDashboard'

import HomePage from './pages/HomePage'
import RestaurantMenu from './pages/RestaurantMenu'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'

function App() {
  return (
    <Routes>

      <Route path="/manager" element={<ManagerDashboard />} />
      <Route path="/" element={<HomePage />} />


<Route path="/track/:orderId" element={<OrderTracking />} />

      <Route
        path="/menu/:restaurantSlug"
        element={<RestaurantMenu />}
      />

      <Route path="/cart" element={<CartPage />} />

      <Route path="/checkout" element={<CheckoutPage />} />
    </Routes>
  )
}

export default App
