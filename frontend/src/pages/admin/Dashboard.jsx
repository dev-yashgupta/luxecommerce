import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts'

// ── Colour palette ────────────────────────────────────────────────────────────
const BRAND   = '#b90041'
const COLORS  = ['#b90041','#3b82f6','#10b981','#f59e0b','#8b5cf6','#06b6d4','#ef4444']
const STATUS_COLORS = {
  Processing: 'bg-yellow-100 text-yellow-800',
  Confirmed: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-indigo-100 text-indigo-800',
  'Out for Delivery': 'bg-purple-100 text-purple-800',
  Delivered: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800',
}

// ── Shared tooltip style ──────────────────────────────────────────────────────
const TooltipStyle = {
  contentStyle: { background: '#fff', border: '1px solid #e2e2e2', borderRadius: 10, fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,.08)' },
  labelStyle: { fontWeight: 700, color: '#1a1c1c', marginBottom: 4 },
  itemStyle: { color: '#5b4042' },
}

// ── Skeleton block ────────────────────────────────────────────────────────────
const Skeleton = ({ h = 'h-8', w = 'w-full' }) => (
  <div className={`${h} ${w} bg-[#f3f3f4] rounded animate-pulse`} />
)

// ── Section card ──────────────────────────────────────────────────────────────
const Card = ({ title, subtitle, action, children, className = '' }) => (
  <div className={`bg-white rounded-xl border border-[#e2e2e2] shadow-sm ${className}`}>
    {(title || action) && (
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
        <div>
          <h3 className="text-base font-bold text-[#1a1c1c]">{title}</h3>
          {subtitle && <p className="text-xs text-[#5b4042] mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="px-6 pb-6">{children}</div>
  </div>
)

// ── Custom pie label ──────────────────────────────────────────────────────────
const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
  if (percent < 0.05) return null
  const RADIAN = Math.PI / 180
  const r = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + r * Math.cos(-midAngle * RADIAN)
  const y = cy + r * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function AdminDashboard() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [revenueView, setRevenueView] = useState('monthly') // 'monthly' | 'daily'

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const stats          = data?.stats || {}
  const monthlyData    = data?.monthlyData || []
  const dailyData      = data?.dailyData || []
  const recentOrders   = data?.recentOrders || []
  const topProducts    = data?.topProducts || []
  const orderStatus    = (data?.orderStatusBreakdown || []).map(s => ({ name: s._id, value: s.count }))
  const paymentMethods = (data?.paymentMethodBreakdown || []).map(p => ({ name: p._id, value: p.count, revenue: p.revenue }))
  const categories     = (data?.categoryBreakdown || []).filter(c => c._id).map(c => ({ name: c._id, revenue: c.revenue, units: c.units }))
  const userGrowth     = data?.userGrowthData || []

  const revenueChartData = revenueView === 'monthly' ? monthlyData : dailyData
  const revenueXKey      = revenueView === 'monthly' ? 'month' : 'date'

  const METRICS = [
    { label: 'Total Revenue',  value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: 'payments',    color: 'text-[#b90041] bg-[#b90041]/10' },
    { label: 'Total Orders',   value: stats.totalOrders  || 0,                          icon: 'shopping_cart', color: 'text-blue-600 bg-blue-100' },
    { label: 'Customers',      value: stats.totalUsers   || 0,                          icon: 'group',         color: 'text-emerald-600 bg-emerald-100' },
    { label: 'Active Products',value: stats.totalProducts|| 0,                          icon: 'inventory_2',   color: 'text-amber-600 bg-amber-100' },
  ]

  return (
    <div className="p-6 md:p-8 space-y-6 bg-[#f9f9f9] min-h-screen">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1c1c]">Dashboard</h1>
          <p className="text-sm text-[#5b4042] mt-0.5">Analytics overview for your store</p>
        </div>
        <Link to="/admin/orders"
          className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-5 py-2.5 rounded-lg hover:bg-[#df2457] transition-colors hidden md:block">
          View Orders
        </Link>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map(m => (
          <div key={m.label} className="bg-white rounded-xl border border-[#e2e2e2] p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${m.color}`}>
              <span className="material-symbols-outlined text-[20px]">{m.icon}</span>
            </div>
            <p className="text-xs text-[#5b4042] uppercase tracking-widest mb-1">{m.label}</p>
            <p className="text-2xl font-black text-[#1a1c1c]">{loading ? '—' : m.value}</p>
          </div>
        ))}
      </div>

      {/* ── Revenue Chart ── */}
      <Card
        title="Revenue & Orders"
        subtitle={revenueView === 'monthly' ? 'Last 12 months' : 'Last 30 days'}
        action={
          <div className="flex gap-1 bg-[#f3f3f4] rounded-lg p-1">
            {['monthly', 'daily'].map(v => (
              <button key={v} onClick={() => setRevenueView(v)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors capitalize ${revenueView === v ? 'bg-white text-[#1a1c1c] shadow-sm' : 'text-[#5b4042] hover:text-[#1a1c1c]'}`}>
                {v}
              </button>
            ))}
          </div>
        }
      >
        {loading ? <Skeleton h="h-64" /> : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={revenueChartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={BRAND} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={BRAND} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey={revenueXKey} tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false}
                interval={revenueView === 'daily' ? 4 : 0} />
              <YAxis yAxisId="rev" tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false}
                tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <YAxis yAxisId="ord" orientation="right" tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false} />
              <Tooltip {...TooltipStyle} formatter={(val, name) => name === 'Revenue' ? [`₹${val.toLocaleString()}`, name] : [val, name]} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Area yAxisId="rev" type="monotone" dataKey="revenue" name="Revenue" stroke={BRAND} strokeWidth={2.5} fill="url(#revGrad)" dot={false} activeDot={{ r: 5 }} />
              <Area yAxisId="ord" type="monotone" dataKey="orders"  name="Orders"  stroke="#3b82f6" strokeWidth={2} fill="url(#ordGrad)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* ── Row 2: Order Status Pie + Payment Methods Bar ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Order Status Donut */}
        <Card title="Order Status" subtitle="All-time breakdown">
          {loading ? <Skeleton h="h-56" /> : orderStatus.length === 0 ? (
            <p className="text-sm text-[#5b4042] py-10 text-center">No orders yet</p>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={220}>
                <PieChart>
                  <Pie data={orderStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                    dataKey="value" labelLine={false} label={PieLabel}>
                    {orderStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...TooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 flex flex-col gap-2">
                {orderStatus.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-xs text-[#5b4042] truncate max-w-[100px]">{s.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[#1a1c1c]">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Payment Methods */}
        <Card title="Payment Methods" subtitle="Orders by payment type">
          {loading ? <Skeleton h="h-56" /> : paymentMethods.length === 0 ? (
            <p className="text-sm text-[#5b4042] py-10 text-center">No orders yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={paymentMethods} margin={{ top: 5, right: 10, left: 0, bottom: 0 }} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false} />
                <Tooltip {...TooltipStyle} />
                <Bar dataKey="value" name="Orders" radius={[6, 6, 0, 0]}>
                  {paymentMethods.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* ── Row 3: Category Revenue + User Growth ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Category Revenue Horizontal Bar */}
        <Card title="Revenue by Category" subtitle="Paid orders only">
          {loading ? <Skeleton h="h-56" /> : categories.length === 0 ? (
            <p className="text-sm text-[#5b4042] py-10 text-center">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={categories} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false}
                  tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false} width={90} />
                <Tooltip {...TooltipStyle} formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 6, 6, 0]}>
                  {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* New User Growth */}
        <Card title="New Customers" subtitle="Last 6 months">
          {loading ? <Skeleton h="h-56" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={userGrowth} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#5b4042' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip {...TooltipStyle} />
                <Line type="monotone" dataKey="newUsers" name="New Customers" stroke="#10b981" strokeWidth={2.5}
                  dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* ── Row 4: Top Products Radial + Category Units Pie ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Top Products radial */}
        <Card title="Top Selling Products" subtitle="By units sold">
          {loading ? <Skeleton h="h-64" /> : topProducts.length === 0 ? (
            <p className="text-sm text-[#5b4042] py-10 text-center">No sales data yet</p>
          ) : (() => {
            const max = Math.max(...topProducts.map(p => p.totalSold), 1)
            const radialData = topProducts.map((p, i) => ({
              name: p.name, brand: p.brand, totalSold: p.totalSold, revenue: p.revenue,
              fill: COLORS[i % COLORS.length],
              pct: Math.round((p.totalSold / max) * 100)
            }))
            return (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="50%" height={220}>
                  <RadialBarChart cx="50%" cy="50%" innerRadius={20} outerRadius={90}
                    data={radialData} startAngle={90} endAngle={-270}>
                    <RadialBar dataKey="pct" cornerRadius={4} background={{ fill: '#f3f3f4' }} />
                    <Tooltip {...TooltipStyle} formatter={(v, n, p) => [`${p.payload.totalSold} units`, p.payload.name]} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="flex-1 flex flex-col gap-2.5">
                  {radialData.map((p, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.fill }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#1a1c1c] truncate">{p.name}</p>
                        <p className="text-[10px] text-[#5b4042]">{p.brand}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-[#1a1c1c]">{p.totalSold}</p>
                        <p className="text-[10px] text-[#5b4042]">₹{p.revenue?.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })()}
        </Card>

        {/* Category units pie */}
        <Card title="Units Sold by Category" subtitle="All-time">
          {loading ? <Skeleton h="h-64" /> : categories.length === 0 ? (
            <p className="text-sm text-[#5b4042] py-10 text-center">No data yet</p>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={220}>
                <PieChart>
                  <Pie data={categories} cx="50%" cy="50%" outerRadius={90}
                    dataKey="units" labelLine={false} label={PieLabel}>
                    {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip {...TooltipStyle} formatter={(v, n, p) => [`${v} units`, p.payload.name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 flex flex-col gap-2">
                {categories.map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-xs text-[#5b4042] truncate max-w-[90px]">{c.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[#1a1c1c]">{c.units}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* ── Recent Orders Table ── */}
      <Card
        title="Recent Orders"
        action={
          <Link to="/admin/orders" className="text-xs font-bold text-[#b90041] hover:underline flex items-center gap-1">
            View All <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        }
      >
        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} />)}</div>
        ) : recentOrders.length === 0 ? (
          <p className="text-sm text-[#5b4042] py-6 text-center">No orders yet</p>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-[#e2e2e2]">
                  {['Order ID', 'Customer', 'Date', 'Total', 'Payment', 'Status'].map(h => (
                    <th key={h} className="text-left py-3 px-2 font-bold text-xs text-[#5b4042] uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o._id} className="border-b border-[#f3f3f4] hover:bg-[#f9f9f9] transition-colors">
                    <td className="py-3 px-2 font-mono font-bold text-xs">#{o._id.slice(-8).toUpperCase()}</td>
                    <td className="py-3 px-2">
                      <p className="font-medium text-[#1a1c1c]">{o.user?.name || 'N/A'}</p>
                      <p className="text-xs text-[#5b4042]">{o.user?.email}</p>
                    </td>
                    <td className="py-3 px-2 text-[#5b4042] text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 px-2 font-bold">₹{o.totalPrice.toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${o.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_COLORS[o.orderStatus] || 'bg-gray-100 text-gray-800'}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

    </div>
  )
}
