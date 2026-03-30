import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { products as seedProducts } from '../data/products'

const StoreContext = createContext(null)
const CART_STORAGE_KEY = 'prorig-cart'
const PRODUCTS_STORAGE_KEY = 'prorig-products'

function readStorage(key, fallback) {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readStorage(CART_STORAGE_KEY, []))
  const [products, setProducts] = useState(() => readStorage(PRODUCTS_STORAGE_KEY, seedProducts))

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
  }, [cartItems])

  useEffect(() => {
    window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products))
  }, [products])

  const addToCart = (product) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id)

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }

      return [...currentItems, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId) => {
    setCartItems((currentItems) => currentItems.filter((item) => item.id !== productId))
  }

  const addProduct = (product) => {
    const nextId = products.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1
    const nextProduct = {
      ...product,
      id: nextId,
      image: product.image || product.name?.en?.slice(0, 2).toUpperCase() || 'PR',
      colors: product.colors?.length ? product.colors : ['#111827', '#64748b', '#cbd5e1'],
      background: product.background || 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)',
    }

    setProducts((current) => [nextProduct, ...current])
  }

  const updateProduct = (productId, updates) => {
    setProducts((current) =>
      current.map((item) => (item.id === productId ? { ...item, ...updates } : item)),
    )

    setCartItems((current) =>
      current.map((item) => (item.id === productId ? { ...item, ...updates } : item)),
    )
  }

  const deleteProduct = (productId) => {
    setProducts((current) => current.filter((item) => item.id !== productId))
    setCartItems((current) => current.filter((item) => item.id !== productId))
  }

  const resetProducts = () => {
    setProducts(seedProducts)
  }

  const value = useMemo(
    () => ({
      cartItems,
      products,
      addToCart,
      removeFromCart,
      addProduct,
      updateProduct,
      deleteProduct,
      resetProducts,
    }),
    [cartItems, products],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)

  if (!context) {
    throw new Error('useStore must be used inside StoreProvider')
  }

  return context
}
