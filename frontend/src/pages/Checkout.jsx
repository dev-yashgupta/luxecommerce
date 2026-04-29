import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Checkout() {
  const { cart, clearCart } = useCart()
  const navigate = useNavigate()
  const [payMethod, setPayMethod] = useState('pay-card')
  const [placing, setPlacing] = useState(false)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [addr, setAddr] = useState({ fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '' })

  useEffect(() => {
    api.get('/users/profile').then(r => {
      const addrs = r.data.user.addresses || []
      setSavedAddresses(addrs)
      // Auto-fill default address if available
      const def = addrs.find(a => a.isDefault) || addrs[0]
      if (def) setAddr({ fullName: def.fullName || '', phone: def.phone || '', addressLine1: def.addressLine1 || '', addressLine2: def.addressLine2 || '', city: def.city || '', state: def.state || '', pincode: def.pincode || '' })
    }).catch(() => {})
  }, [])

  const items = cart.items || []
  const priceTotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const mrpTotal = items.reduce((s, i) => s + i.mrp * i.quantity, 0)
  const shipping = priceTotal > 499 ? 0 : 49
  const tax = Math.round(priceTotal * 0.05)
  const platformFee = 20
  const couponDiscount = cart.couponDiscount || 0
  const total = priceTotal + shipping + tax + platformFee - couponDiscount

  const methodMap = { 'pay-card': 'Card', 'pay-upi': 'UPI', 'pay-netbanking': 'NetBanking', 'pay-cod': 'COD' }

  const handleOrder = async () => {
    if (!addr.addressLine1 || !addr.city || !addr.pincode || !addr.fullName) {
      toast.error('Please fill in all required shipping fields'); return
    }
    setPlacing(true)
    try {
      await api.post('/orders', { shippingAddress: addr, paymentMethod: methodMap[payMethod] })
      await clearCart()
      toast.success('Order placed successfully! 🎉')
      navigate('/orders')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order')
    } finally { setPlacing(false) }
  }

  return (
    <div className="min-h-screen bg-[#f9f9f9]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Nav */}
      <nav className="bg-white border-b border-[#e2e2e2] shadow-sm sticky top-0 z-50 flex justify-between items-center w-full px-10 py-4 max-w-[1440px] mx-auto">
        <Link to="/" className="text-2xl font-black tracking-tighter text-[#1a1c1c]">LuxeCommerce</Link>
        <div className="flex items-center gap-2 text-[#5b4042]">
          <span className="material-symbols-outlined text-[18px]">lock</span>
          <span className="text-sm">Secure Checkout</span>
        </div>
      </nav>

      <main className="flex-grow w-full max-w-[1440px] mx-auto px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-10">
          {/* Progress */}
          <div className="w-full flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-[#e2e2e2] -z-10" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-[2px] bg-[#b90041] -z-10" />
            {[{ n: '✓', label: 'SHIPPING' }, { n: '2', label: 'PAYMENT' }, { n: '3', label: 'REVIEW' }].map((s, i) => (
              <div key={i} className="flex flex-col items-center gap-2 bg-[#f9f9f9] px-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i < 2 ? 'bg-[#b90041] text-white' : 'border-2 border-[#e2e2e2] text-[#5b4042]'}`}>{s.n}</div>
                <span className={`font-bold text-xs ${i === 1 ? 'text-[#b90041]' : i < 1 ? 'text-[#1a1c1c]' : 'text-[#5b4042]'}`}>{s.label}</span>
              </div>
            ))}
          </div>

          {/* Shipping Address */}
          <div className="bg-white border border-[#e2e2e2] rounded p-8 flex flex-col gap-6">
            <h2 className="text-xl font-bold text-[#1a1c1c]">Shipping Address</h2>

            {/* Saved address selector */}
            {savedAddresses.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-3">Saved Addresses</p>
                <div className="flex flex-col gap-2">
                  {savedAddresses.map(a => (
                    <label key={a._id} className="flex items-start gap-3 border border-[#e2e2e2] rounded-lg p-3 cursor-pointer hover:border-[#b90041] transition-colors">
                      <input type="radio" name="saved_addr" className="mt-1 accent-[#b90041]"
                        checked={addr.addressLine1 === a.addressLine1 && addr.pincode === a.pincode}
                        onChange={() => setAddr({ fullName: a.fullName || '', phone: a.phone || '', addressLine1: a.addressLine1 || '', addressLine2: a.addressLine2 || '', city: a.city || '', state: a.state || '', pincode: a.pincode || '' })} />
                      <div>
                        <p className="font-bold text-sm text-[#1a1c1c]">{a.fullName} {a.isDefault && <span className="text-[10px] text-[#b90041] font-bold ml-1">(Default)</span>}</p>
                        <p className="text-xs text-[#5b4042]">{a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ''}, {a.city}, {a.state} — {a.pincode}</p>
                      </div>
                    </label>
                  ))}
                  <label className="flex items-center gap-3 border border-dashed border-[#e2e2e2] rounded-lg p-3 cursor-pointer hover:border-[#b90041] transition-colors">
                    <input type="radio" name="saved_addr" className="accent-[#b90041]"
                      checked={!savedAddresses.some(a => a.addressLine1 === addr.addressLine1 && a.pincode === addr.pincode)}
                      onChange={() => setAddr({ fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '' })} />
                    <span className="text-sm font-medium text-[#5b4042]">+ Use a different address</span>
                  </label>
                </div>
                <div className="border-t border-[#e2e2e2] my-4" />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { key: 'fullName', label: 'FULL NAME *', placeholder: 'Jane Doe' },
                { key: 'phone', label: 'PHONE *', placeholder: '10-digit number' },
                { key: 'addressLine1', label: 'ADDRESS LINE 1 *', placeholder: 'Street address', full: true },
                { key: 'addressLine2', label: 'ADDRESS LINE 2', placeholder: 'Apartment, suite, etc.', full: true },
                { key: 'city', label: 'CITY *', placeholder: 'Mumbai' },
                { key: 'state', label: 'STATE *', placeholder: 'Maharashtra' },
                { key: 'pincode', label: 'PINCODE *', placeholder: '400001' },
              ].map(f => (
                <div key={f.key} className={`flex flex-col gap-2 ${f.full ? 'md:col-span-2' : ''}`}>
                  <label className="font-bold text-xs text-[#1a1c1c]">{f.label}</label>
                  <input
                    value={addr[f.key]} onChange={e => setAddr(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full bg-white border border-[#e2e2e2] rounded px-4 py-3 text-sm text-[#1a1c1c] focus:border-[#1a1c1c] focus:ring-0 outline-none transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white border border-[#e2e2e2] rounded p-8 flex flex-col gap-6">
            <div>
              <h2 className="text-xl font-bold text-[#1a1c1c] mb-1">Payment Method</h2>
              <p className="text-sm text-[#5b4042]">All transactions are secure and encrypted.</p>
            </div>
            <div className="flex flex-col border border-[#e2e2e2] rounded overflow-hidden">
              {[
                { id: 'pay-card', label: 'Credit or Debit Card', icon: 'credit_card' },
                { id: 'pay-upi', label: 'UPI / QR Code', icon: 'qr_code_scanner' },
                { id: 'pay-netbanking', label: 'Net Banking', icon: 'account_balance' },
                { id: 'pay-cod', label: 'Cash on Delivery', icon: 'payments' },
              ].map((m, i) => (
                <div key={m.id} className={`border-b border-[#e2e2e2] last:border-0 p-6 ${payMethod === m.id ? 'bg-[#f3f3f4]' : 'bg-white'}`}>
                  <div className="flex items-center gap-4">
                    <input type="radio" id={m.id} name="payment_method" checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} className="w-5 h-5 accent-[#b90041]" />
                    <label htmlFor={m.id} className="text-lg font-semibold text-[#1a1c1c] flex-grow cursor-pointer">{m.label}</label>
                    <span className="material-symbols-outlined text-[#5b4042]">{m.icon}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mt-4">
              <Link to="/cart" className="font-bold text-xs text-[#1a1c1c] flex items-center gap-2 hover:opacity-70 transition-opacity uppercase tracking-widest">
                <span className="material-symbols-outlined">arrow_back</span> Return to Bag
              </Link>
              <button
                onClick={handleOrder} disabled={placing}
                className="bg-[#b90041] text-white font-bold text-xs px-8 py-4 rounded hover:bg-[#df2457] transition-colors flex items-center gap-2 uppercase tracking-widest disabled:opacity-60"
              >
                {placing ? 'Placing Order...' : 'Place Order'}
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right — Order Summary */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-white border border-[#e2e2e2] rounded p-8 sticky top-24 flex flex-col gap-6">
            <h2 className="font-semibold text-lg text-[#1a1c1c] border-b border-[#e2e2e2] pb-4">Order Summary</h2>
            <div className="flex flex-col gap-6 max-h-[400px] overflow-y-auto pr-2">
              {items.map(item => (
                <div key={item._id} className="flex gap-4">
                  <div className="w-20 h-[106px] bg-[#e8e8e8] relative rounded overflow-hidden shrink-0">
                    <img src={item.image || 'https://via.placeholder.com/80x106'} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute -top-2 -right-2 bg-[#1a1c1c] text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white z-10">{item.quantity}</div>
                  </div>
                  <div className="flex flex-col flex-grow">
                    <span className="font-bold text-xs text-[#5b4042] mb-1">{item.brand}</span>
                    <span className="text-sm text-[#1a1c1c] font-medium leading-tight">{item.name}</span>
                    {item.size && <span className="text-xs text-[#5b4042] mt-1">Size: {item.size}</span>}
                    <span className="text-sm text-[#1a1c1c] mt-auto">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 pt-6 border-t border-[#e2e2e2] text-sm">
              <div className="flex justify-between text-[#5b4042]"><span>Subtotal</span><span className="text-[#1a1c1c] font-medium">₹{priceTotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-[#5b4042]"><span>Discount</span><span className="text-green-600 font-medium">−₹{(mrpTotal - priceTotal).toLocaleString()}</span></div>
              {couponDiscount > 0 && <div className="flex justify-between text-[#5b4042]"><span>Coupon</span><span className="text-green-600 font-medium">−₹{couponDiscount}</span></div>}
              <div className="flex justify-between text-[#5b4042]"><span>Shipping</span><span className="text-[#1a1c1c] font-medium">{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
              <div className="flex justify-between text-[#5b4042]"><span>Tax (5%)</span><span className="text-[#1a1c1c] font-medium">₹{tax}</span></div>
              <div className="flex justify-between text-[#5b4042]"><span>Platform Fee</span><span className="text-[#1a1c1c] font-medium">₹{platformFee}</span></div>
            </div>
            <div className="flex justify-between items-end pt-6 border-t border-[#e2e2e2]">
              <span className="text-lg font-bold text-[#1a1c1c]">Total</span>
              <span className="text-2xl font-bold text-[#1a1c1c]">₹{total.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[#5b4042]">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span className="text-xs font-bold">Secure Checkout</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
