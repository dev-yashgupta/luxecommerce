import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const { isLoggedIn } = useAuth()
  const { addToCart } = useCart()
  const [wishlisted, setWishlisted] = useState(false)
  const [addingCart, setAddingCart] = useState(false)

  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0

  const toggleWishlist = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { toast.error('Please login first'); return }
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/remove/${product._id}`)
        setWishlisted(false)
        toast.success('Removed from wishlist')
      } else {
        await api.post('/wishlist/add', { productId: product._id })
        setWishlisted(true)
        toast.success('Added to wishlist ❤️')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    }
  }

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { toast.error('Please login first'); return }
    setAddingCart(true)
    try {
      await addToCart(product._id, product.sizes?.[0] || '', product.colors?.[0] || '')
      toast.success('Added to bag!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    } finally {
      setAddingCart(false)
    }
  }

  return (
    <Link to={`/products/${product._id}`} className="group cursor-pointer">
      <div className="relative w-full aspect-[3/4] bg-[#e2e2e2] mb-3 overflow-hidden rounded-[2px]">
        <img
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
          src={product.images?.[0] || 'https://via.placeholder.com/300x400'}
          alt={product.name}
          loading="lazy"
        />
        {product.ratings > 0 && (
          <div className="absolute top-2 left-2 bg-white/90 px-2 py-0.5 rounded-sm flex items-center gap-1 shadow-sm">
            <span className="font-bold text-[10px] text-[#1a1c1c]">{product.ratings.toFixed(1)}</span>
            <span className="material-symbols-outlined text-[10px] text-[#b90041] icon-fill">star</span>
          </div>
        )}
        <button
          onClick={toggleWishlist}
          className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-sm hover:bg-white transition-colors opacity-0 group-hover:opacity-100"
        >
          <span className={`material-symbols-outlined text-[18px] ${wishlisted ? 'text-[#b90041] icon-fill' : 'text-[#5b4042]'}`}>favorite</span>
        </button>
        <button
          onClick={handleAddToCart}
          disabled={addingCart || product.stock === 0}
          className="absolute bottom-0 left-0 right-0 bg-[#1a1c1c] text-white text-xs font-bold uppercase tracking-widest py-3 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#2f3131] disabled:bg-slate-400"
        >
          {product.stock === 0 ? 'Out of Stock' : addingCart ? 'Adding...' : 'Add to Bag'}
        </button>
      </div>
      <div className="px-1">
        <h3 className="font-bold text-[14px] text-[#1a1c1c] leading-tight mb-1 truncate">{product.brand}</h3>
        <p className="text-[14px] text-[#5b4042] truncate mb-1">{product.name}</p>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-bold text-[14px] text-[#1a1c1c]">₹{product.price?.toLocaleString()}</span>
          {discount > 0 && (
            <>
              <span className="text-[11px] text-[#5b4042] line-through">₹{product.mrp?.toLocaleString()}</span>
              <span className="font-bold text-[10px] text-[#ff905a] uppercase tracking-wider">({discount}% OFF)</span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}
