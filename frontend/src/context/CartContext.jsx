import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth()
  const [cart, setCart] = useState({ items: [], couponCode: '', couponDiscount: 0 })
  const [cartCount, setCartCount] = useState(0)

  const fetchCart = async () => {
    if (!isLoggedIn) return
    try {
      const { data } = await api.get('/cart')
      setCart(data.cart)
      setCartCount(data.cart.items?.length || 0)
    } catch {}
  }

  useEffect(() => { fetchCart() }, [isLoggedIn])

  const addToCart = async (productId, size, color, quantity = 1) => {
    const { data } = await api.post('/cart/add', { productId, size, color, quantity })
    setCart(data.cart)
    setCartCount(data.cart.items?.length || 0)
    return data
  }

  const updateItem = async (itemId, quantity) => {
    const { data } = await api.put(`/cart/update/${itemId}`, { quantity })
    setCart(data.cart)
    setCartCount(data.cart.items?.length || 0)
  }

  const removeItem = async (itemId) => {
    const { data } = await api.delete(`/cart/remove/${itemId}`)
    setCart(data.cart)
    setCartCount(data.cart.items?.length || 0)
  }

  const applyCoupon = async (code) => {
    const { data } = await api.post('/cart/coupon', { code })
    setCart(data.cart)
    return data
  }

  const removeCoupon = async () => {
    const { data } = await api.delete('/cart/coupon')
    setCart(data.cart)
  }

  const clearCart = async () => {
    await api.delete('/cart/clear')
    setCart({ items: [], couponCode: '', couponDiscount: 0 })
    setCartCount(0)
  }

  return (
    <CartContext.Provider value={{ cart, cartCount, fetchCart, addToCart, updateItem, removeItem, applyCoupon, removeCoupon, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
