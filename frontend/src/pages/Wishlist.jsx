import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { useCart } from '../context/CartContext'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Wishlist() {
  const { addToCart } = useCart()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchWishlist = () => {
    api.get('/wishlist').then(r => setItems(r.data.wishlist.items || [])).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { fetchWishlist() }, [])

  const remove = async (productId) => {
    try {
      await api.delete(`/wishlist/remove/${productId}`)
      setItems(prev => prev.filter(i => i.product?._id !== productId))
      toast.success('Removed from wishlist')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const moveToCart = async (product) => {
    try {
      await addToCart(product._id, product.sizes?.[0] || '', product.colors?.[0] || '')
      await api.delete(`/wishlist/remove/${product._id}`)
      setItems(prev => prev.filter(i => i.product?._id !== product._id))
      toast.success('Moved to bag! 🛍️')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  return (
    <Layout>
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10">
        <div className="flex items-baseline justify-between mb-8">
          <h1 className="text-3xl font-bold text-[#1a1c1c]">My Wishlist</h1>
          <span className="text-base text-[#5a5d73]">{items.length} Items</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-[#e2e2e2] rounded mb-3" />
                <div className="h-4 bg-[#e2e2e2] rounded mb-2 w-1/2" />
                <div className="h-3 bg-[#e2e2e2] rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-7xl text-[#e2e2e2] block mb-4">favorite_border</span>
            <h2 className="text-2xl font-bold text-[#1a1c1c] mb-2">Your wishlist is empty</h2>
            <p className="text-[#5b4042] mb-6">Save items you love here</p>
            <Link to="/products" className="bg-[#b90041] text-white font-bold px-8 py-3 rounded uppercase tracking-wider text-sm hover:bg-[#df2457] transition-colors">Explore Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map(item => {
              const p = item.product
              if (!p) return null
              const discount = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0
              return (
                <div key={p._id} className="group bg-white border border-[#e2e2e2] rounded-lg overflow-hidden">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#e2e2e2]">
                    <Link to={`/products/${p._id}`}>
                      <img src={p.images?.[0] || 'https://via.placeholder.com/300x400'} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </Link>
                    <button onClick={() => remove(p._id)} className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-sm hover:bg-white transition-colors">
                      <span className="material-symbols-outlined text-[18px] text-[#b90041] icon-fill">favorite</span>
                    </button>
                    {p.stock === 0 && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                        <span className="font-bold text-[#1a1c1c] text-sm uppercase tracking-widest">Out of Stock</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-bold text-xs text-[#5b4042] uppercase mb-1">{p.brand}</p>
                    <p className="font-medium text-sm text-[#1a1c1c] mb-2 truncate">{p.name}</p>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="font-bold text-sm text-[#1a1c1c]">₹{p.price?.toLocaleString()}</span>
                      {discount > 0 && (
                        <>
                          <span className="text-xs text-[#5b4042] line-through">₹{p.mrp?.toLocaleString()}</span>
                          <span className="text-[10px] font-bold text-[#ff905a]">({discount}% OFF)</span>
                        </>
                      )}
                    </div>
                    {p.stock > 0 && (
                      <button onClick={() => moveToCart(p)} className="w-full border border-[#b90041] text-[#b90041] font-bold py-2 rounded text-xs uppercase tracking-wider hover:bg-[#b90041] hover:text-white transition-colors">
                        Move to Bag
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
