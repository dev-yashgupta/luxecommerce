import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'

const TIER_COLORS = { Bronze: 'bg-amber-100 text-amber-700', Silver: 'bg-slate-100 text-slate-600', Gold: 'bg-yellow-100 text-yellow-700', Platinum: 'bg-purple-100 text-purple-700' }

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const fetchCustomers = () => {
    api.get('/users/admin/all?limit=100').then(r => setCustomers(r.data.users)).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { fetchCustomers() }, [])

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.put(`/users/admin/${id}/status`)
      setCustomers(prev => prev.map(c => c._id === id ? { ...c, isActive: !c.isActive } : c))
      toast.success(data.message)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const filtered = customers.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1c1c]">Customer Insights</h1>
          <p className="text-sm text-[#5b4042] mt-1">{customers.length} registered customers</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Customers', val: customers.length, icon: 'group' },
          { label: 'Active', val: customers.filter(c => c.isActive).length, icon: 'check_circle' },
          { label: 'Gold+ Members', val: customers.filter(c => ['Gold', 'Platinum'].includes(c.loyaltyTier)).length, icon: 'star' },
          { label: 'New This Month', val: customers.filter(c => new Date(c.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length, icon: 'person_add' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-[#e2e2e2] rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-[#b90041]/10 rounded-lg text-[#b90041]">
                <span className="material-symbols-outlined text-[18px]">{s.icon}</span>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#1a1c1c]">{loading ? '—' : s.val}</p>
            <p className="text-xs text-[#5b4042] mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white border border-[#e2e2e2] rounded-xl p-4 mb-6">
        <div className="relative max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#5b4042] text-[18px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..."
            className="w-full border border-[#e2e2e2] rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#e2e2e2] rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#e2e2e2] bg-[#f9f9f9]">
                {['Customer', 'Phone', 'Joined', 'Tier', 'Points', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-4 px-4 font-bold text-xs text-[#5b4042] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i}><td colSpan={7} className="py-4 px-4"><div className="h-8 bg-[#f3f3f4] rounded animate-pulse" /></td></tr>)
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-[#5b4042]">No customers found</td></tr>
              ) : (
                filtered.map(c => (
                  <tr key={c._id} className="border-b border-[#f3f3f4] hover:bg-[#f9f9f9] transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#b90041]/10 text-[#b90041] font-bold text-sm flex items-center justify-center shrink-0">
                          {c.name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-[#1a1c1c]">{c.name}</p>
                          <p className="text-xs text-[#5b4042]">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[#5b4042]">{c.phone || '—'}</td>
                    <td className="py-4 px-4 text-[#5b4042]">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${TIER_COLORS[c.loyaltyTier] || 'bg-gray-100 text-gray-700'}`}>{c.loyaltyTier}</span>
                    </td>
                    <td className="py-4 px-4 font-medium">{c.loyaltyPoints}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="py-4 px-4">
                      <button onClick={() => toggleStatus(c._id)} className={`text-xs font-medium hover:underline ${c.isActive ? 'text-red-500' : 'text-green-600'}`}>
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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
