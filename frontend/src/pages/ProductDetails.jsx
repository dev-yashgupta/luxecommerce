import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Layout from '../components/Layout'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function ProductDetails() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const { isLoggedIn } = useAuth()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [mainImg, setMainImg] = useState('')
  const [adding, setAdding] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)

  useEffect(() => {
    setLoading(true)
    api.get(`/products/${id}`).then(r => {
      setProduct(r.data.product)
      setMainImg(r.data.product.images?.[0] || '')
      setSelectedSize(r.data.product.sizes?.[0] || '')
      setSelectedColor(r.data.product.colors?.[0] || '')
      // fetch related
      api.get(`/products?category=${r.data.product.category}&limit=4`).then(rel => {
        setRelated(rel.data.products.filter(p => p._id !== id))
      }).catch(() => {})
    }).catch(() => toast.error('Product not found'))
    .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = async () => {
    if (!isLoggedIn) { toast.error('Please login first'); return }
    if (product.sizes?.length > 0 && !selectedSize) { toast.error('Please select a size'); return }
    setAdding(true)
    try {
      await addToCart(product._id, selectedSize, selectedColor)
      toast.success('Added to bag!')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setAdding(false) }
  }

  const handleWishlist = async () => {
    if (!isLoggedIn) { toast.error('Please login first'); return }
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/remove/${product._id}`)
        setWishlisted(false); toast.success('Removed from wishlist')
      } else {
        await api.post('/wishlist/add', { productId: product._id })
        setWishlisted(true); toast.success('Added to wishlist ❤️')
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) { toast.error('Please login first'); return }
    try {
      await api.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewText })
      toast.success('Review submitted!')
      setReviewText('')
      const r = await api.get(`/products/${id}`)
      setProduct(r.data.product)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  if (loading) return (
    <Layout>
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 aspect-[3/4] bg-[#e2e2e2] rounded" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-6 bg-[#e2e2e2] rounded w-1/3" />
            <div className="h-8 bg-[#e2e2e2] rounded w-2/3" />
            <div className="h-10 bg-[#e2e2e2] rounded w-1/2" />
          </div>
        </div>
      </div>
    </Layout>
  )

  if (!product) return <Layout><div className="text-center py-20 text-[#5b4042]">Product not found</div></Layout>

  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0

  return (
    <Layout>
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#5b4042] mb-6">
          <Link to="/" className="hover:text-[#b90041]">Home</Link>
          <span>/</span>
          <Link to={`/products?category=${product.category}`} className="hover:text-[#b90041]">{product.category}</Link>
          <span>/</span>
          <span className="text-[#1a1c1c] font-medium truncate max-w-[200px]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Images */}
          <div className="lg:col-span-7 flex gap-4">
            {/* Thumbnails */}
            {product.images?.length > 1 && (
              <div className="flex flex-col gap-2 w-20 shrink-0">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setMainImg(img)}
                    className={`aspect-[3/4] overflow-hidden rounded border-2 transition-colors ${mainImg === img ? 'border-[#1a1c1c]' : 'border-transparent'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            {/* Main image */}
            <div className="flex-1 aspect-[3/4] bg-[#e2e2e2] rounded overflow-hidden">
              <img src={mainImg || product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-5">
            <p className="font-bold text-xs text-[#5b4042] uppercase tracking-widest mb-1">{product.brand}</p>
            <h1 className="text-2xl font-bold text-[#1a1c1c] mb-4">{product.name}</h1>

            {/* Rating */}
            {product.ratings > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-0.5 rounded text-xs font-bold">
                  {product.ratings.toFixed(1)} <span className="material-symbols-outlined text-[12px] icon-fill">star</span>
                </div>
                <span className="text-sm text-[#5b4042]">({product.numReviews} ratings)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-2xl font-bold text-[#1a1c1c]">₹{product.price?.toLocaleString()}</span>
              {discount > 0 && (
                <>
                  <span className="text-base text-[#5b4042] line-through">₹{product.mrp?.toLocaleString()}</span>
                  <span className="text-base font-bold text-[#b90041]">{discount}% OFF</span>
                </>
              )}
            </div>

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-bold text-[#1a1c1c] mb-3">SELECT SIZE</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(s => (
                    <button key={s} onClick={() => setSelectedSize(s)}
                      className={`w-12 h-12 rounded-full border-2 text-sm font-bold transition-colors ${selectedSize === s ? 'border-[#1a1c1c] bg-[#1a1c1c] text-white' : 'border-[#e2e2e2] text-[#1a1c1c] hover:border-[#1a1c1c]'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-bold text-[#1a1c1c] mb-3">COLOR: <span className="font-normal">{selectedColor}</span></p>
                <div className="flex gap-2">
                  {product.colors.map(c => (
                    <button key={c} onClick={() => setSelectedColor(c)}
                      className={`px-3 py-1 border-2 rounded text-xs font-medium transition-colors ${selectedColor === c ? 'border-[#1a1c1c] bg-[#1a1c1c] text-white' : 'border-[#e2e2e2] text-[#1a1c1c] hover:border-[#1a1c1c]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock */}
            {product.stock === 0 && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded text-sm font-medium">Out of Stock</div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={adding || product.stock === 0}
                className="flex-1 bg-[#b90041] text-white font-bold uppercase tracking-widest py-4 rounded hover:bg-[#df2457] transition-colors disabled:opacity-50 text-sm"
              >
                {adding ? 'Adding...' : product.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
              </button>
              <button
                onClick={handleWishlist}
                className={`flex-1 border-2 font-bold uppercase tracking-widest py-4 rounded transition-colors text-sm ${wishlisted ? 'border-[#b90041] text-[#b90041] bg-[#ffd9dc]' : 'border-[#e2e2e2] text-[#1a1c1c] hover:border-[#1a1c1c]'}`}
              >
                <span className="material-symbols-outlined text-[18px] align-middle mr-1">{wishlisted ? 'favorite' : 'favorite_border'}</span>
                Wishlist
              </button>
            </div>

            {/* Description */}
            <div className="border-t border-[#e2e2e2] pt-6">
              <h3 className="font-bold text-sm text-[#1a1c1c] mb-3 uppercase tracking-widest">Product Details</h3>
              <p className="text-sm text-[#5b4042] leading-relaxed">{product.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                {product.returnPolicy && (
                  <div className="flex items-center gap-2 text-[#5b4042]">
                    <span className="material-symbols-outlined text-[16px] text-green-600">assignment_return</span>
                    {product.returnPolicy}
                  </div>
                )}
                <div className="flex items-center gap-2 text-[#5b4042]">
                  <span className="material-symbols-outlined text-[16px] text-green-600">verified_user</span>
                  100% Authentic
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16 border-t border-[#e2e2e2] pt-10">
          <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">Customer Reviews</h2>
          {product.reviews?.length === 0 ? (
            <p className="text-[#5b4042] text-sm mb-6">No reviews yet. Be the first!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {product.reviews?.slice(0, 6).map((r, i) => (
                <div key={i} className="bg-white border border-[#e2e2e2] rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-0.5 rounded text-xs font-bold">
                      {r.rating} <span className="material-symbols-outlined text-[10px] icon-fill">star</span>
                    </div>
                    <span className="font-bold text-sm text-[#1a1c1c]">{r.name}</span>
                  </div>
                  <p className="text-sm text-[#5b4042]">{r.comment}</p>
                </div>
              ))}
            </div>
          )}

          {/* Add review */}
          {isLoggedIn && (
            <form onSubmit={handleReview} className="bg-white border border-[#e2e2e2] rounded-lg p-6 max-w-lg">
              <h3 className="font-bold text-sm text-[#1a1c1c] mb-4 uppercase tracking-widest">Write a Review</h3>
              <div className="flex items-center gap-2 mb-4">
                {[1,2,3,4,5].map(s => (
                  <button key={s} type="button" onClick={() => setReviewRating(s)}>
                    <span className={`material-symbols-outlined text-[24px] ${s <= reviewRating ? 'text-yellow-400 icon-fill' : 'text-[#e2e2e2]'}`}>star</span>
                  </button>
                ))}
              </div>
              <textarea
                value={reviewText} onChange={e => setReviewText(e.target.value)}
                rows={3} placeholder="Share your experience..."
                className="w-full border border-[#e2e2e2] rounded px-3 py-2 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041] resize-none"
              />
              <button type="submit" className="mt-3 bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-6 py-2 rounded hover:bg-[#df2457] transition-colors">
                Submit Review
              </button>
            </form>
          )}
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-[#e2e2e2] pt-10">
            <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.slice(0, 4).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
