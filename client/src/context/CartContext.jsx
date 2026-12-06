
import { createContext, useContext, useState } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState({})

  const addItem = (id) => {
    setCart(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }))
  }

  const removeItem = (id) => {
    setCart(prev => {
      const updated = { ...prev }

      if (updated[id] > 1) {
        updated[id]--
      } else {
        delete updated[id]
      }

      return updated
    })
  }

  const clearCart = () => {
    setCart({})
  }

  const totalItems = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0
  )

  return (
    <CartContext.Provider value={{
      cart,
      addItem,
      removeItem,
      clearCart,
      totalItems
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
