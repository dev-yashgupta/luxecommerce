import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Customer pages
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Profile from './pages/Profile'
import Wishlist from './pages/Wishlist'
import Contact from './pages/Contact'
import Login from './pages/Login'

// Admin pages
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import { lazy, Suspense } from 'react'
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const AdminOrders    = lazy(() => import('./pages/admin/Orders'))
const AdminProducts  = lazy(() => import('./pages/admin/Products'))
const AdminCustomers = lazy(() => import('./pages/admin/Customers'))
const AdminContacts  = lazy(() => import('./pages/admin/Contacts'))
const AdminSettings  = lazy(() => import('./pages/admin/Settings'))

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { isLoggedIn, isAdmin } = useAuth()
  if (!isLoggedIn) return <Navigate to="/admin/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Customer */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<Suspense fallback={<div className="p-8 text-[#5b4042]">Loading...</div>}><AdminDashboard /></Suspense>} />
            <Route path="orders"    element={<Suspense fallback={null}><AdminOrders /></Suspense>} />
            <Route path="products"  element={<Suspense fallback={null}><AdminProducts /></Suspense>} />
            <Route path="customers" element={<Suspense fallback={null}><AdminCustomers /></Suspense>} />
            <Route path="contacts"  element={<Suspense fallback={null}><AdminContacts /></Suspense>} />
            <Route path="settings"  element={<Suspense fallback={null}><AdminSettings /></Suspense>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}
