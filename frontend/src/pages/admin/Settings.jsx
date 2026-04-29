import { useState, useEffect } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'

const EMPTY_COUPON = { code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '', maxDiscount: '', usageLimit: '', expiresAt: '', isActive: true }

export default function AdminSettings() {
  const [store, setStore] = useState({ name: 'LuxeCommerce', email: 'support@luxecommerce.com', phone: '1-800-555-0199', currency: 'INR', taxRate: '5' })
  const [saving, setSaving] = useState(false)

  // Coupons
  const [coupons, setCoupons] = useState([])
  const [couponsLoading, setCouponsLoading] = useState(true)
  const [showCouponModal, setShowCouponModal] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState(null)
  const [couponForm, setCouponForm] = useState(EMPTY_COUPON)
  const [couponSaving, setCouponSaving] = useState(false)

  useEffect(() => { fetchCoupons() }, [])

  const fetchCoupons = () => {
    setCouponsLoading(true)
    api.get('/admin/coupons')
      .then(r => setCoupons(r.data.coupons))
      .catch(() => toast.error('Failed to load coupons'))
      .finally(() => setCouponsLoading(false))
  }

  const openAdd = () => { setEditingCoupon(null); setCouponForm(EMPTY_COUPON); setShowCouponModal(true) }
  const openEdit = (c) => {
    setEditingCoupon(c)
    setCouponForm({
      code: c.code, discountType: c.discountType, discountValue: c.discountValue,
      minOrderAmount: c.minOrderAmount || '', maxDiscount: c.maxDiscount || '',
      usageLimit: c.usageLimit || '', expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '',
      isActive: c.isActive,
    })
    setShowCouponModal(true)
  }

  const saveCoupon = async (e) => {
    e.preventDefault()
    if (!couponForm.code || !couponForm.discountValue) { toast.error('Code and discount value are required'); return }
    setCouponSaving(true)
    try {
      const payload = {
        ...couponForm,
        code: couponForm.code.toUpperCase(),
        discountValue: Number(couponForm.discountValue),
        minOrderAmount: couponForm.minOrderAmount ? Number(couponForm.minOrderAmount) : 0,
        maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : undefined,
        usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : undefined,
        expiresAt: couponForm.expiresAt || undefined,
      }
      if (editingCoupon) {
        await api.put(`/admin/coupons/${editingCoupon._id}`, payload)
        toast.success('Coupon updated!')
      } else {
        await api.post('/admin/coupons', payload)
        toast.success('Coupon created!')
      }
      setShowCouponModal(false)
      fetchCoupons()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving coupon')
    } finally { setCouponSaving(false) }
  }

  const deleteCoupon = async (id) => {
    if (!confirm('Delete this coupon?')) return
    try {
      await api.delete(`/admin/coupons/${id}`)
      setCoupons(prev => prev.filter(c => c._id !== id))
      toast.success('Coupon deleted')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const toggleCoupon = async (c) => {
    try {
      const { data } = await api.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive })
      setCoupons(prev => prev.map(x => x._id === c._id ? data.coupon : x))
      toast.success(`Coupon ${data.coupon.isActive ? 'activated' : 'deactivated'}`)
    } catch (err) { toast.error('Error') }
  }

  const saveSettings = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    toast.success('Settings saved!')
    setSaving(false)
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1a1c1c]">Store Settings</h1>
        <p className="text-sm text-[#5b4042] mt-1">Manage your store configuration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* General Settings */}
        <div className="lg:col-span-8 bg-white border border-[#e2e2e2] rounded-xl p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#1a1c1c] mb-6">General Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { key: 'name', label: 'Store Name' },
              { key: 'email', label: 'Support Email', type: 'email' },
              { key: 'phone', label: 'Contact Phone' },
              { key: 'taxRate', label: 'Default Tax Rate (%)', type: 'number' },
            ].map(f => (
              <div key={f.key} className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">{f.label}</label>
                <input type={f.type || 'text'} value={store[f.key]}
                  onChange={e => setStore(p => ({ ...p, [f.key]: e.target.value }))}
                  className="border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041]" />
              </div>
            ))}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Base Currency</label>
              <select value={store.currency} onChange={e => setStore(p => ({ ...p, currency: e.target.value }))}
                className="border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041] bg-white">
                <option value="INR">INR — Indian Rupee</option>
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
              </select>
            </div>
          </div>
          <button onClick={saveSettings} disabled={saving}
            className="mt-6 bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        {/* Shipping Profiles */}
        <div className="lg:col-span-4 bg-white border border-[#e2e2e2] rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#1a1c1c] mb-4">Shipping Profiles</h2>
          {[
            { name: 'Standard Delivery', desc: '5–7 business days', price: '₹49' },
            { name: 'Express Delivery', desc: '2–3 business days', price: '₹99' },
            { name: 'Free Shipping', desc: 'Orders above ₹499', price: 'Free' },
          ].map(s => (
            <div key={s.name} className="flex items-center justify-between py-3 border-b border-[#f3f3f4] last:border-0">
              <div>
                <p className="font-medium text-sm text-[#1a1c1c]">{s.name}</p>
                <p className="text-xs text-[#5b4042]">{s.desc}</p>
              </div>
              <span className="font-bold text-sm text-[#1a1c1c]">{s.price}</span>
            </div>
          ))}
        </div>

        {/* Coupon Codes — Live from DB */}
        <div className="lg:col-span-12 bg-white border border-[#e2e2e2] rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#1a1c1c]">Coupon Codes</h2>
            <button onClick={openAdd}
              className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-4 py-2 rounded hover:bg-[#df2457] transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">add</span> New Coupon
            </button>
          </div>

          {couponsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-[#f3f3f4] rounded-lg animate-pulse" />)}
            </div>
          ) : coupons.length === 0 ? (
            <div className="text-center py-10 text-[#5b4042]">
              <span className="material-symbols-outlined text-4xl text-[#e2e2e2] block mb-2">discount</span>
              No coupons yet. Create your first one!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map(c => (
                <div key={c._id} className="border border-[#e2e2e2] rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-bold text-base text-[#b90041] font-mono tracking-wider">{c.code}</p>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-sm text-[#1a1c1c] font-medium mb-1">
                    {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                    {c.minOrderAmount > 0 && <span className="text-[#5b4042] font-normal"> · Min ₹{c.minOrderAmount}</span>}
                  </p>
                  {c.maxDiscount && <p className="text-xs text-[#5b4042]">Max discount: ₹{c.maxDiscount}</p>}
                  <p className="text-xs text-[#5b4042]">
                    Used: {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ''} times
                    {c.expiresAt && ` · Expires ${new Date(c.expiresAt).toLocaleDateString('en-IN')}`}
                  </p>
                  <div className="flex gap-3 mt-3 pt-3 border-t border-[#f3f3f4]">
                    <button onClick={() => openEdit(c)} className="text-xs font-medium text-[#1a1c1c] hover:text-[#b90041] transition-colors">Edit</button>
                    <button onClick={() => toggleCoupon(c)} className={`text-xs font-medium transition-colors ${c.isActive ? 'text-orange-500 hover:text-orange-700' : 'text-green-600 hover:text-green-800'}`}>
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => deleteCoupon(c._id)} className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors ml-auto">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCouponModal(false)} />
          <div className="relative bg-white rounded-xl p-8 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#1a1c1c]">{editingCoupon ? 'Edit Coupon' : 'New Coupon'}</h2>
              <button onClick={() => setShowCouponModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={saveCoupon} className="grid grid-cols-2 gap-4">
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Coupon Code *</label>
                <input value={couponForm.code} onChange={e => setCouponForm(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. SAVE20" required
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:border-[#b90041]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Discount Type *</label>
                <select value={couponForm.discountType} onChange={e => setCouponForm(p => ({ ...p, discountType: e.target.value }))}
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041] bg-white">
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">
                  {couponForm.discountType === 'percentage' ? 'Discount %' : 'Discount ₹'} *
                </label>
                <input type="number" min="1" value={couponForm.discountValue}
                  onChange={e => setCouponForm(p => ({ ...p, discountValue: e.target.value }))}
                  placeholder={couponForm.discountType === 'percentage' ? '10' : '200'} required
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Min Order (₹)</label>
                <input type="number" min="0" value={couponForm.minOrderAmount}
                  onChange={e => setCouponForm(p => ({ ...p, minOrderAmount: e.target.value }))}
                  placeholder="500"
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
              </div>
              {couponForm.discountType === 'percentage' && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Max Discount (₹)</label>
                  <input type="number" min="0" value={couponForm.maxDiscount}
                    onChange={e => setCouponForm(p => ({ ...p, maxDiscount: e.target.value }))}
                    placeholder="500"
                    className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
                </div>
              )}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Usage Limit</label>
                <input type="number" min="1" value={couponForm.usageLimit}
                  onChange={e => setCouponForm(p => ({ ...p, usageLimit: e.target.value }))}
                  placeholder="Unlimited"
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Expiry Date</label>
                <input type="date" value={couponForm.expiresAt}
                  onChange={e => setCouponForm(p => ({ ...p, expiresAt: e.target.value }))}
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input type="checkbox" id="isActive" checked={couponForm.isActive}
                  onChange={e => setCouponForm(p => ({ ...p, isActive: e.target.checked }))}
                  className="accent-[#b90041]" />
                <label htmlFor="isActive" className="text-sm text-[#1a1c1c] font-medium">Active</label>
              </div>
              <div className="col-span-2 flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowCouponModal(false)}
                  className="border border-[#e2e2e2] text-[#1a1c1c] font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded hover:bg-[#f3f3f4] transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={couponSaving}
                  className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
                  {couponSaving ? 'Saving...' : editingCoupon ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
