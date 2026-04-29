import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

export default function Cart() {
  const { cart, updateItem, removeItem, applyCoupon, removeCoupon } = useCart()
  const [couponInput, setCouponInput] = useState('')
  const navigate = useNavigate()

  const items = cart.items || []
  const mrpTotal = items.reduce((s, i) => s + i.mrp * i.quantity, 0)
  const priceTotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const discount = mrpTotal - priceTotal
  const shipping = priceTotal > 499 ? 0 : 49
  const platformFee = 20
  const couponDiscount = cart.couponDiscount || 0
  const total = priceTotal + shipping + platformFee - couponDiscount

  const handleCoupon = async () => {
    if (!couponInput.trim()) return
    try {
      const data = await applyCoupon(couponInput.trim())
      toast.success(data.message)
      setCouponInput('')
    } catch (err) { toast.error(err.response?.data?.message || 'Invalid coupon') }
  }

  if (items.length === 0) return (
    <Layout>
      <div className="max-w-[1200px] mx-auto px-4 md:px-12 py-20 text-center">
        <span className="material-symbols-outlined text-7xl text-[#e2e2e2] block mb-4">shopping_bag</span>
        <h2 className="text-2xl font-bold text-[#1a1c1c] mb-2">Your bag is empty</h2>
        <p className="text-[#5b4042] mb-8">Add items to it now</p>
        <Link to="/products" className="bg-[#b90041] text-white font-bold uppercase tracking-widest px-10 py-4 rounded hover:bg-[#df2457] transition-colors text-sm">Shop Now</Link>
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="max-w-[1200px] mx-auto px-4 md:px-12 py-8">
        {/* Progress */}
        <div className="flex justify-center items-center mb-10 gap-3 text-xs font-bold uppercase tracking-widest text-[#e2e2e2]">
          <span className="text-[#b90041] border-b-2 border-[#b90041] pb-1">BAG</span>
          <span>─────</span>
          <span>ADDRESS</span>
          <span>─────</span>
          <span>PAYMENT</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {/* Delivery banner */}
            <div className="bg-white border border-[#e2e2e2] p-4 flex items-center justify-between rounded">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#5b4042] text-[20px]">local_shipping</span>
                <span className="text-sm text-[#1a1c1c]">Free delivery on orders above <span className="font-bold">₹499</span></span>
              </div>
            </div>

            <div className="flex items-center justify-between py-2">
              <h1 className="text-xl font-bold text-[#1a1c1c]">My Bag <span className="text-[#e2e2e2] font-normal text-base">({items.length} Items)</span></h1>
            </div>

            {items.map(item => (
              <div key={item._id} className="bg-white border border-[#e2e2e2] p-4 flex gap-6 rounded relative">
                <button onClick={() => removeItem(item._id)} className="absolute top-4 right-4 text-[#e2e2e2] hover:text-red-500 transition-colors">
                  <span className="material-symbols-outlined">close</span>
                </button>
                <div className="w-32 shrink-0">
                  <img src={item.image || 'https://via.placeholder.com/128x170'} alt={item.name} className="w-full aspect-[3/4] object-cover bg-[#eeeeee] rounded" />
                </div>
                <div className="flex flex-col flex-grow py-2">
                  <div className="mb-2 pr-8">
                    <h3 className="font-bold text-xs text-[#1a1c1c] uppercase tracking-wider mb-1">{item.brand}</h3>
                    <p className="text-sm text-[#5b4042]">{item.name}</p>
                    {item.size && <p className="text-xs text-[#8f6f72] mt-1">Size: {item.size}{item.color ? ` | Color: ${item.color}` : ''}</p>}
                  </div>
                  {/* Qty */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center border border-[#e2e2e2] rounded overflow-hidden">
                      <button onClick={() => updateItem(item._id, item.quantity - 1)} className="px-3 py-1 hover:bg-[#eeeeee] transition-colors font-bold text-[#1a1c1c]">−</button>
                      <span className="px-3 py-1 font-bold text-xs text-[#1a1c1c] border-x border-[#e2e2e2]">{item.quantity}</span>
                      <button onClick={() => updateItem(item._id, item.quantity + 1)} className="px-3 py-1 hover:bg-[#eeeeee] transition-colors font-bold text-[#1a1c1c]">+</button>
                    </div>
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-xl font-bold text-[#1a1c1c]">₹{(item.price * item.quantity).toLocaleString()}</span>
                    {item.mrp > item.price && (
                      <>
                        <span className="text-sm text-[#5b4042] line-through mb-0.5">₹{(item.mrp * item.quantity).toLocaleString()}</span>
                        <span className="text-xs font-bold text-[#b90041] mb-0.5">{Math.round(((item.mrp - item.price) / item.mrp) * 100)}% OFF</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-auto text-[#5b4042]">
                    <span className="material-symbols-outlined text-[14px]">assignment_return</span>
                    <span className="text-xs"><span className="font-bold text-[#1a1c1c]">14 days</span> return available</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 flex flex-col gap-4">
              {/* Coupon */}
              <div className="bg-white border border-[#e2e2e2] p-4 rounded">
                <h4 className="font-bold text-xs text-[#5b4042] uppercase tracking-widest mb-3">Coupons</h4>
                <div className="flex gap-2">
                  <input
                    value={couponInput} onChange={e => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]"
                  />
                  <button onClick={handleCoupon} className="border border-[#b90041] text-[#b90041] px-4 py-2 rounded font-bold text-xs uppercase hover:bg-[#ffd9dc] transition-colors">Apply</button>
                </div>
                {cart.couponCode && (
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-green-600 text-xs font-medium">✓ "{cart.couponCode}" applied — saving ₹{couponDiscount}</p>
                    <button onClick={removeCoupon} className="text-xs text-red-500 hover:underline">Remove</button>
                  </div>
                )}
              </div>

              {/* Price details */}
              <div className="bg-white border border-[#e2e2e2] p-4 rounded">
                <h4 className="font-bold text-xs text-[#5b4042] uppercase tracking-widest mb-4 border-b border-[#e2e2e2] pb-3">Price Details ({items.length} Items)</h4>
                <div className="flex flex-col gap-3 text-sm text-[#1a1c1c] mb-4">
                  <div className="flex justify-between"><span className="text-[#5b4042]">Total MRP</span><span>₹{mrpTotal.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-[#5b4042]">Discount on MRP</span><span className="text-green-600 font-medium">−₹{discount.toLocaleString()}</span></div>
                  {couponDiscount > 0 && <div className="flex justify-between"><span className="text-[#5b4042]">Coupon Discount</span><span className="text-green-600 font-medium">−₹{couponDiscount}</span></div>}
                  <div className="flex justify-between"><span className="text-[#5b4042]">Platform Fee</span><span>₹{platformFee}</span></div>
                  <div className="flex justify-between"><span className="text-[#5b4042]">Shipping Fee</span><span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
                </div>
                <div className="border-t border-[#e2e2e2] pt-4 mb-4 flex justify-between items-center">
                  <span className="text-lg font-bold text-[#1a1c1c]">Total Amount</span>
                  <span className="text-lg font-bold text-[#1a1c1c]">₹{total.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full bg-[#b90041] text-white py-3 font-bold uppercase tracking-widest rounded hover:bg-[#df2457] transition-colors text-sm"
                >
                  Place Order
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
