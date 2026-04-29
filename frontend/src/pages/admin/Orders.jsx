import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  Processing: 'bg-yellow-100 text-yellow-800', Confirmed: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-indigo-100 text-indigo-800', 'Out for Delivery': 'bg-purple-100 text-purple-800',
  Delivered: 'bg-green-100 text-green-800', Cancelled: 'bg-red-100 text-red-800',
}
const ALL_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')

  const fetchOrders = () => {
    const params = { limit: 100 }
    if (filter) params.status = filter
    api.get('/orders', { params }).then(r => setOrders(r.data.orders)).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { fetchOrders() }, [filter])

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { orderStatus: status })
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: status } : o))
      toast.success(`Status updated to ${status}`)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const filtered = orders.filter(o =>
    !search || o._id.includes(search) || o.user?.name?.toLowerCase().includes(search.toLowerCase()) || o.user?.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1c1c]">Order Management</h1>
          <p className="text-sm text-[#5b4042] mt-1">{orders.length} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#e2e2e2] rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#5b4042] text-[18px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID or customer..."
            className="w-full border border-[#e2e2e2] rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="border border-[#e2e2e2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#b90041] bg-white">
          <option value="">All Statuses</option>
          {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#e2e2e2] rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#e2e2e2] bg-[#f9f9f9]">
                {['Order ID', 'Customer', 'Date', 'Total', 'Payment', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left py-4 px-4 font-bold text-xs text-[#5b4042] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="py-4 px-4"><div className="h-8 bg-[#f3f3f4] rounded animate-pulse" /></td></tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-[#5b4042]">No orders found</td></tr>
              ) : (
                filtered.map(o => (
                  <tr key={o._id} className="border-b border-[#f3f3f4] hover:bg-[#f9f9f9] transition-colors">
                    <td className="py-4 px-4 font-medium">#{o._id.slice(-8).toUpperCase()}</td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[#1a1c1c]">{o.user?.name || 'N/A'}</p>
                      <p className="text-xs text-[#5b4042]">{o.user?.email}</p>
                    </td>
                    <td className="py-4 px-4 text-[#5b4042]">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-4 px-4 font-bold">₹{o.totalPrice.toLocaleString()}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${o.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{o.paymentStatus}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[o.orderStatus] || 'bg-gray-100 text-gray-800'}`}>{o.orderStatus}</span>
                    </td>
                    <td className="py-4 px-4">
                      <select value={o.orderStatus} onChange={e => updateStatus(o._id, e.target.value)}
                        className="border border-[#e2e2e2] rounded px-2 py-1 text-xs focus:outline-none focus:border-[#b90041] bg-white">
                        {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
