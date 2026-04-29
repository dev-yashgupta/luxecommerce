import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'

const EMPTY_ADDR = { fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', isDefault: false }

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })
  const [activeTab, setActiveTab] = useState('profile')

  // Address state
  const [addresses, setAddresses] = useState([])
  const [showAddrModal, setShowAddrModal] = useState(false)
  const [editingAddr, setEditingAddr] = useState(null)
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR)
  const [addrSaving, setAddrSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get('/users/profile'),
      api.get('/orders/my'),
    ]).then(([p, o]) => {
      setProfile(p.data.user)
      setAddresses(p.data.user.addresses || [])
      setForm({ name: p.data.user.name, phone: p.data.user.phone || '' })
      setRecentOrders(o.data.orders.slice(0, 3))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const saveProfile = async () => {
    if (!form.name) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      const { data } = await api.put('/users/profile', form)
      setProfile(data.user)
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const changePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) { toast.error('Fill both fields'); return }
    if (pwForm.newPassword.length < 6) { toast.error('New password must be at least 6 characters'); return }
    try {
      await api.put('/auth/change-password', pwForm)
      toast.success('Password changed!')
      setPwForm({ currentPassword: '', newPassword: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const openAddAddr = () => { setEditingAddr(null); setAddrForm(EMPTY_ADDR); setShowAddrModal(true) }
  const openEditAddr = (addr) => {
    setEditingAddr(addr)
    setAddrForm({ fullName: addr.fullName || '', phone: addr.phone || '', addressLine1: addr.addressLine1 || '', addressLine2: addr.addressLine2 || '', city: addr.city || '', state: addr.state || '', pincode: addr.pincode || '', isDefault: addr.isDefault || false })
    setShowAddrModal(true)
  }

  const saveAddress = async (e) => {
    e.preventDefault()
    if (!addrForm.fullName || !addrForm.addressLine1 || !addrForm.city || !addrForm.state || !addrForm.pincode) {
      toast.error('Please fill all required fields'); return
    }
    setAddrSaving(true)
    try {
      let data
      if (editingAddr) {
        ({ data } = await api.put(`/users/address/${editingAddr._id}`, addrForm))
      } else {
        ({ data } = await api.post('/users/address', addrForm))
      }
      setAddresses(data.addresses)
      setShowAddrModal(false)
      toast.success(editingAddr ? 'Address updated!' : 'Address added!')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setAddrSaving(false) }
  }

  const deleteAddress = async (id) => {
    if (!confirm('Delete this address?')) return
    try {
      const { data } = await api.delete(`/users/address/${id}`)
      setAddresses(data.addresses)
      toast.success('Address deleted')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const handleLogout = () => { logout(); navigate('/') }

  const tierColors = { Bronze: 'text-amber-700 bg-amber-100', Silver: 'text-slate-600 bg-slate-100', Gold: 'text-yellow-700 bg-yellow-100', Platinum: 'text-purple-700 bg-purple-100' }

  return (
    <Layout>
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row gap-10">
        {/* Sidebar */}
        <aside className="w-full md:w-72 shrink-0">
          <div className="bg-white border border-[#e2e2e2] rounded-xl p-6 mb-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-[#b90041]/10 text-[#b90041] flex items-center justify-center text-2xl font-black">
                {profile?.name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="font-bold text-[#1a1c1c]">{profile?.name || user?.name}</p>
                <p className="text-sm text-[#5b4042]">{profile?.email || user?.email}</p>
                {profile?.loyaltyTier && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${tierColors[profile.loyaltyTier] || 'text-gray-700 bg-gray-100'}`}>
                    {profile.loyaltyTier} Member
                  </span>
                )}
              </div>
            </div>
            {profile?.loyaltyPoints > 0 && (
              <div className="text-sm text-[#5b4042]">
                <span className="font-bold text-[#1a1c1c]">{profile.loyaltyPoints}</span> loyalty points
              </div>
            )}
          </div>

          <nav className="bg-white border border-[#e2e2e2] rounded-xl overflow-hidden">
            {[
              { id: 'profile', label: 'Profile Information', icon: 'person' },
              { id: 'addresses', label: 'Saved Addresses', icon: 'location_on' },
              { id: 'orders', label: 'Recent Orders', icon: 'receipt_long' },
              { id: 'security', label: 'Security', icon: 'lock' },
            ].map(item => (
              <button key={item.id} onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors border-b border-[#e2e2e2] last:border-0 ${activeTab === item.id ? 'text-[#b90041] bg-[#ffd9dc] font-semibold' : 'text-[#5b4042] hover:text-[#1a1c1c] hover:bg-[#f3f3f4]'}`}>
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                {item.label}
              </button>
            ))}
            <Link to="/orders" className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#5b4042] hover:text-[#1a1c1c] hover:bg-[#f3f3f4] transition-colors border-b border-[#e2e2e2]">
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              All Orders
            </Link>
            <Link to="/wishlist" className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#5b4042] hover:text-[#1a1c1c] hover:bg-[#f3f3f4] transition-colors border-b border-[#e2e2e2]">
              <span className="material-symbols-outlined text-[18px]">favorite</span>
              Wishlist
            </Link>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors">
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Logout
            </button>
          </nav>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-[#e2e2e2] rounded w-1/3" />
              <div className="h-40 bg-[#e2e2e2] rounded" />
            </div>
          ) : (
            <>
              {/* Profile tab */}
              {activeTab === 'profile' && (
                <div className="bg-white border border-[#e2e2e2] rounded-xl p-8">
                  <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">Personal Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                    <div>
                      <label className="block text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Full Name</label>
                      <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        className="w-full border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Email</label>
                      <input value={profile?.email || ''} disabled
                        className="w-full border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#5b4042] bg-[#f3f3f4] cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Phone</label>
                      <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                        className="w-full border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041]" placeholder="10-digit number" />
                    </div>
                  </div>
                  <button onClick={saveProfile} disabled={saving}
                    className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}

              {/* Addresses tab */}
              {activeTab === 'addresses' && (
                <div className="bg-white border border-[#e2e2e2] rounded-xl p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-[#1a1c1c]">Saved Addresses</h2>
                    <button onClick={openAddAddr}
                      className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-5 py-2.5 rounded hover:bg-[#df2457] transition-colors flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px]">add</span> Add Address
                    </button>
                  </div>
                  {addresses.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-5xl text-[#e2e2e2] block mb-3">location_off</span>
                      <p className="text-[#5b4042] mb-4">No saved addresses yet</p>
                      <button onClick={openAddAddr} className="text-[#b90041] font-bold text-sm hover:underline">Add your first address</button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addresses.map(addr => (
                        <div key={addr._id} className={`border rounded-xl p-5 relative ${addr.isDefault ? 'border-[#b90041] bg-[#b90041]/5' : 'border-[#e2e2e2]'}`}>
                          {addr.isDefault && (
                            <span className="absolute top-3 right-3 text-[10px] font-bold text-[#b90041] bg-[#b90041]/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Default</span>
                          )}
                          <p className="font-bold text-sm text-[#1a1c1c] mb-1">{addr.fullName}</p>
                          <p className="text-sm text-[#5b4042]">{addr.addressLine1}</p>
                          {addr.addressLine2 && <p className="text-sm text-[#5b4042]">{addr.addressLine2}</p>}
                          <p className="text-sm text-[#5b4042]">{addr.city}, {addr.state} — {addr.pincode}</p>
                          {addr.phone && <p className="text-sm text-[#5b4042] mt-1">📞 {addr.phone}</p>}
                          <div className="flex gap-3 mt-4 pt-3 border-t border-[#e2e2e2]">
                            <button onClick={() => openEditAddr(addr)} className="text-xs font-medium text-[#1a1c1c] hover:text-[#b90041] transition-colors">Edit</button>
                            <button onClick={() => deleteAddress(addr._id)} className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors">Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Orders tab */}
              {activeTab === 'orders' && (
                <div className="bg-white border border-[#e2e2e2] rounded-xl p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-[#1a1c1c]">Recent Orders</h2>
                    <Link to="/orders" className="text-sm text-[#b90041] font-bold hover:underline">View All</Link>
                  </div>
                  {recentOrders.length === 0 ? (
                    <p className="text-[#5b4042] text-sm">No orders yet.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {recentOrders.map(o => (
                        <div key={o._id} className="flex items-center justify-between py-3 border-b border-[#e2e2e2] last:border-0">
                          <div>
                            <p className="font-bold text-sm text-[#1a1c1c]">#{o._id.slice(-8).toUpperCase()}</p>
                            <p className="text-xs text-[#5b4042]">{new Date(o.createdAt).toLocaleDateString('en-IN')}</p>
                          </div>
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${o.orderStatus === 'Delivered' ? 'bg-green-100 text-green-700' : o.orderStatus === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{o.orderStatus}</span>
                          <span className="font-bold text-sm text-[#1a1c1c]">₹{o.totalPrice.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Security tab */}
              {activeTab === 'security' && (
                <div className="bg-white border border-[#e2e2e2] rounded-xl p-8">
                  <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">Change Password</h2>
                  <div className="flex flex-col gap-5 max-w-md">
                    <div>
                      <label className="block text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Current Password</label>
                      <input type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                        className="w-full border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041]" placeholder="Enter current password" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">New Password</label>
                      <input type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                        className="w-full border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041]" placeholder="Min 6 characters" />
                    </div>
                    <button onClick={changePassword}
                      className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded hover:bg-[#df2457] transition-colors w-fit">
                      Update Password
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Address Modal */}
      {showAddrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddrModal(false)} />
          <div className="relative bg-white rounded-xl p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#1a1c1c]">{editingAddr ? 'Edit Address' : 'Add New Address'}</h2>
              <button onClick={() => setShowAddrModal(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={saveAddress} className="grid grid-cols-2 gap-4">
              {[
                { key: 'fullName', label: 'Full Name *', placeholder: 'Jane Doe', full: true },
                { key: 'phone', label: 'Phone *', placeholder: '10-digit number' },
                { key: 'addressLine1', label: 'Address Line 1 *', placeholder: 'Street, House No.', full: true },
                { key: 'addressLine2', label: 'Address Line 2', placeholder: 'Apartment, Floor (optional)', full: true },
                { key: 'city', label: 'City *', placeholder: 'Mumbai' },
                { key: 'state', label: 'State *', placeholder: 'Maharashtra' },
                { key: 'pincode', label: 'Pincode *', placeholder: '400001' },
              ].map(f => (
                <div key={f.key} className={`flex flex-col gap-1 ${f.full ? 'col-span-2' : ''}`}>
                  <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">{f.label}</label>
                  <input value={addrForm[f.key]} onChange={e => setAddrForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
                </div>
              ))}
              <div className="col-span-2 flex items-center gap-2">
                <input type="checkbox" id="isDefault" checked={addrForm.isDefault}
                  onChange={e => setAddrForm(p => ({ ...p, isDefault: e.target.checked }))}
                  className="accent-[#b90041]" />
                <label htmlFor="isDefault" className="text-sm text-[#1a1c1c] font-medium">Set as default address</label>
              </div>
              <div className="col-span-2 flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddrModal(false)}
                  className="border border-[#e2e2e2] text-[#1a1c1c] font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded hover:bg-[#f3f3f4] transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={addrSaving}
                  className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
                  {addrSaving ? 'Saving...' : editingAddr ? 'Update' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
