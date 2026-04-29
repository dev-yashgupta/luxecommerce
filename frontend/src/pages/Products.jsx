import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import ProductCard from '../components/ProductCard'
import api from '../services/api'

const CATEGORIES = ['Men', 'Women', 'Kids', 'Beauty', 'Home & Living', 'Accessories']
const DISCOUNTS = [{ label: '10% and above', value: 10 }, { label: '20% and above', value: 20 }, { label: '30% and above', value: 30 }, { label: '50% and above', value: 50 }]
const SORT_OPTIONS = [
  { label: 'Recommended', value: '' },
  { label: "What's New", value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Better Discount', value: 'discount' },
  { label: 'Top Rated', value: 'rating' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || ''
  const minDiscount = searchParams.get('minDiscount') || ''
  const trending = searchParams.get('trending') || ''

  const fetchProducts = useCallback(async (pg = 1, append = false) => {
    setLoading(true)
    try {
      const params = { page: pg, limit: 20 }
      if (category) params.category = category
      if (search) params.search = search
      if (sort) params.sort = sort
      if (minDiscount) params.minDiscount = minDiscount
      if (trending) params.trending = trending
      const { data } = await api.get('/products', { params })
      setProducts(prev => append ? [...prev, ...data.products] : data.products)
      setTotal(data.total)
      setHasMore(pg < data.pages)
    } catch {}
    setLoading(false)
  }, [category, search, sort, minDiscount, trending])

  useEffect(() => { setPage(1); fetchProducts(1) }, [fetchProducts])

  const loadMore = () => { const next = page + 1; setPage(next); fetchProducts(next, true) }

  const setFilter = (key, val) => {
    const p = new URLSearchParams(searchParams)
    if (val) p.set(key, val); else p.delete(key)
    setSearchParams(p)
  }

  return (
    <Layout>
      <div className="max-w-[1600px] mx-auto px-4 md:px-12 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#5b4042] mb-4">
          <a href="/" className="hover:text-[#b90041]">Home</a>
          <span>/</span>
          <span className="text-[#1a1c1c] font-medium">{category || 'All Products'}</span>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className={`w-64 shrink-0 hidden md:block`}>
            <div className="sticky top-24">
              <h2 className="font-bold text-[#1a1c1c] uppercase tracking-widest text-xs mb-6">Filters</h2>

              {/* Category */}
              <div className="mb-6 border-b border-[#e2e2e2] pb-6">
                <h3 className="font-bold text-sm text-[#1a1c1c] mb-3">Category</h3>
                {CATEGORIES.map(c => (
                  <label key={c} className="flex items-center gap-2 mb-2 cursor-pointer group">
                    <input
                      type="radio" name="category" value={c}
                      checked={category === c}
                      onChange={() => setFilter('category', c)}
                      className="accent-[#b90041]"
                    />
                    <span className="text-sm text-[#5b4042] group-hover:text-[#1a1c1c]">{c}</span>
                  </label>
                ))}
                {category && (
                  <button onClick={() => setFilter('category', '')} className="text-xs text-[#b90041] mt-1 hover:underline">Clear</button>
                )}
              </div>

              {/* Discount */}
              <div className="mb-6 border-b border-[#e2e2e2] pb-6">
                <h3 className="font-bold text-sm text-[#1a1c1c] mb-3">Discount Range</h3>
                {DISCOUNTS.map(d => (
                  <label key={d.value} className="flex items-center gap-2 mb-2 cursor-pointer group">
                    <input
                      type="radio" name="discount" value={d.value}
                      checked={minDiscount === String(d.value)}
                      onChange={() => setFilter('minDiscount', d.value)}
                      className="accent-[#b90041]"
                    />
                    <span className="text-sm text-[#5b4042] group-hover:text-[#1a1c1c]">{d.label}</span>
                  </label>
                ))}
                {minDiscount && (
                  <button onClick={() => setFilter('minDiscount', '')} className="text-xs text-[#b90041] mt-1 hover:underline">Clear</button>
                )}
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <h1 className="text-xl font-bold text-[#1a1c1c]">{category || 'All Products'}</h1>
                <p className="text-sm text-[#5b4042]">{total} Products</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="md:hidden flex items-center gap-1 border border-[#e2e2e2] px-3 py-2 rounded text-sm font-medium">
                  <span className="material-symbols-outlined text-[18px]">filter_list</span> Filter
                </button>
                <select
                  value={sort}
                  onChange={e => setFilter('sort', e.target.value)}
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041] bg-white"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Grid */}
            {loading && products.length === 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] bg-[#e2e2e2] rounded mb-3" />
                    <div className="h-4 bg-[#e2e2e2] rounded mb-2 w-1/2" />
                    <div className="h-3 bg-[#e2e2e2] rounded w-3/4" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <span className="material-symbols-outlined text-6xl text-[#e2e2e2] block mb-4">search_off</span>
                <h2 className="text-xl font-bold text-[#1a1c1c] mb-2">No products found</h2>
                <p className="text-[#5b4042]">Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>
                {hasMore && (
                  <div className="text-center mt-10">
                    <button
                      onClick={loadMore}
                      disabled={loading}
                      className="border-2 border-[#1a1c1c] text-[#1a1c1c] font-bold uppercase tracking-widest px-10 py-3 text-sm hover:bg-[#1a1c1c] hover:text-white transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Loading...' : 'Load More'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative bg-white w-72 h-full overflow-y-auto p-6 ml-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-[#1a1c1c] uppercase tracking-widest text-xs">Filters</h2>
              <button onClick={() => setSidebarOpen(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="mb-6">
              <h3 className="font-bold text-sm text-[#1a1c1c] mb-3">Category</h3>
              {CATEGORIES.map(c => (
                <label key={c} className="flex items-center gap-2 mb-2 cursor-pointer">
                  <input type="radio" name="cat-m" value={c} checked={category === c} onChange={() => { setFilter('category', c); setSidebarOpen(false) }} className="accent-[#b90041]" />
                  <span className="text-sm text-[#5b4042]">{c}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
