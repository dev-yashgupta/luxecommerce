import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  Processing: 'bg-yellow-100 text-yellow-800',
  Confirmed: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-indigo-100 text-indigo-800',
  'Out for Delivery': 'bg-purple-100 text-purple-800',
  Delivered: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800',
  Returned: 'bg-gray-100 text-gray-800',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data.orders)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const cancelOrder = async (id) => {
    if (!confirm('Cancel this order?')) return
    try {
      await api.put(`/orders/${id}/cancel`, { reason: 'Cancelled by customer' })
      toast.success('Order cancelled')
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: 'Cancelled' } : o))
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  return (
    <Layout>
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row gap-10">
        {/* Sidebar */}
        <aside className="w-full md:w-64 hidden md:flex flex-col gap-3 shrink-0">
          <h2 className="text-xl font-bold text-[#1a1c1c] mb-3">My Account</h2>
          <nav className="flex flex-col gap-1">
            {[
              { label: 'Profile Information', to: '/profile' },
              { label: 'Order History', to: '/orders', active: true },
              { label: 'Wishlist', to: '/wishlist' },
              { label: 'Contact Support', to: '/contact' },
            ].map(item => (
              <Link key={item.to} to={item.to}
                className={`px-4 py-2 text-base rounded transition-colors ${item.active ? 'text-[#b90041] bg-[#ffd9dc] font-semibold' : 'text-[#5b4042] hover:text-[#1a1c1c] hover:bg-[#eeeeee]'}`}>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main */}
        <section className="flex-grow flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#e2e2e2] pb-4">
            <div>
              <h1 className="text-3xl font-bold text-[#1a1c1c]">Order History</h1>
              <p className="text-sm text-[#5b4042] mt-1">View and manage your recent purchases.</p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse bg-white border border-[#e2e2e2] rounded-xl p-6 h-32" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <span className="material-symbols-outlined text-7xl text-[#e2e2e2] block mb-4">receipt_long</span>
              <h2 className="text-2xl font-bold text-[#1a1c1c] mb-2">No orders yet</h2>
              <p className="text-[#5b4042] mb-6">Your order history will appear here</p>
              <Link to="/products" className="bg-[#b90041] text-white font-bold px-8 py-3 rounded uppercase tracking-wider text-sm hover:bg-[#df2457] transition-colors">Start Shopping</Link>
            </div>
          ) : (
            orders.map(order => (
              <div key={order._id} className="bg-white border border-[#e2e2e2] rounded-xl overflow-hidden">
                {/* Header */}
                <div className="bg-[#f3f3f4] px-6 py-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#e2e2e2]">
                  <div className="flex flex-wrap gap-x-10 gap-y-2">
                    {[
                      { label: 'ORDER PLACED', val: new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                      { label: 'TOTAL', val: `₹${order.totalPrice.toLocaleString()}` },
                      { label: 'PAYMENT', val: order.paymentMethod },
                    ].map(f => (
                      <div key={f.label} className="flex flex-col">
                        <span className="font-bold text-xs text-[#5b4042] uppercase">{f.label}</span>
                        <span className="text-sm text-[#1a1c1c] mt-1">{f.val}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col md:items-end">
                    <span className="font-bold text-xs text-[#5b4042] uppercase">ORDER #{order._id.slice(-8).toUpperCase()}</span>
                    <span className={`mt-1 px-3 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-800'}`}>{order.orderStatus}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="p-6 flex flex-col gap-4">
                  {order.orderItems.map((item, i) => (
                    <div key={i} className="flex gap-4 items-center">
                      <img src={item.image || 'https://via.placeholder.com/64x85'} alt={item.name} className="w-16 h-20 object-cover rounded bg-[#eeeeee] shrink-0" />
                      <div className="flex-1">
                        <p className="font-bold text-xs text-[#5b4042] uppercase">{item.brand}</p>
                        <p className="font-medium text-sm text-[#1a1c1c]">{item.name}</p>
                        <p className="text-xs text-[#5b4042] mt-1">Qty: {item.quantity}{item.size ? ` | Size: ${item.size}` : ''}</p>
                      </div>
                      <p className="font-bold text-sm text-[#1a1c1c]">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="px-6 pb-6 flex flex-wrap gap-3">
                  {order.trackingNumber && (
                    <div className="text-xs text-[#5b4042]">Tracking: <span className="font-bold text-[#1a1c1c]">{order.trackingNumber}</span></div>
                  )}
                  {order.estimatedDelivery && order.orderStatus !== 'Delivered' && order.orderStatus !== 'Cancelled' && (
                    <div className="text-xs text-[#5b4042]">Est. Delivery: <span className="font-bold text-[#1a1c1c]">{new Date(order.estimatedDelivery).toLocaleDateString('en-IN')}</span></div>
                  )}
                  {['Processing', 'Confirmed'].includes(order.orderStatus) && (
                    <button onClick={() => cancelOrder(order._id)} className="text-red-500 border border-red-200 px-4 py-2 rounded text-sm font-medium hover:bg-red-50 transition-colors">Cancel Order</button>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </Layout>
  )
}
