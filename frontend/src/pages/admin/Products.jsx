import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', brand: '', description: '', category: 'Women', price: '', mrp: '', stock: '', sku: '', images: '' })
  const [saving, setSaving] = useState(false)

  const fetchProducts = () => {
    api.get('/products?limit=100').then(r => setProducts(r.data.products)).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { fetchProducts() }, [])

  const deleteProduct = async (id) => {
    if (!confirm('Remove this product?')) return
    try {
      await api.delete(`/products/${id}`)
      setProducts(prev => prev.filter(p => p._id !== id))
      toast.success('Product removed')
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const addProduct = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price), mrp: Number(form.mrp), stock: Number(form.stock), images: form.images ? form.images.split(',').map(s => s.trim()) : [] }
      await api.post('/products', payload)
      toast.success('Product added!')
      setShowAdd(false)
      setForm({ name: '', brand: '', description: '', category: 'Women', price: '', mrp: '', stock: '', sku: '', images: '' })
      fetchProducts()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.brand.toLowerCase().includes(search.toLowerCase()) || p.sku?.includes(search)
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1c1c]">Product Management</h1>
          <p className="text-sm text-[#5b4042] mt-1">{products.length} products</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-5 py-2.5 rounded-lg hover:bg-[#df2457] transition-colors flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">add</span> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="bg-white border border-[#e2e2e2] rounded-xl p-4 mb-6">
        <div className="relative max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#5b4042] text-[18px]">search</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
            className="w-full border border-[#e2e2e2] rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#e2e2e2] rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#e2e2e2] bg-[#f9f9f9]">
                {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-4 px-4 font-bold text-xs text-[#5b4042] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i}><td colSpan={7} className="py-4 px-4"><div className="h-8 bg-[#f3f3f4] rounded animate-pulse" /></td></tr>)
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-[#5b4042]">No products found</td></tr>
              ) : (
                filtered.map(p => (
                  <tr key={p._id} className="border-b border-[#f3f3f4] hover:bg-[#f9f9f9] transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0] || 'https://via.placeholder.com/40x53'} className="w-10 h-[53px] object-cover rounded bg-[#eeeeee] shrink-0" alt="" />
                        <div>
                          <p className="font-medium text-[#1a1c1c] truncate max-w-[180px]">{p.name}</p>
                          <p className="text-xs text-[#5b4042]">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[#5b4042] font-mono text-xs">{p.sku}</td>
                    <td className="py-4 px-4 text-[#5b4042]">{p.category}</td>
                    <td className="py-4 px-4 font-bold">₹{p.price.toLocaleString()}</td>
                    <td className="py-4 px-4">{p.stock}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.stock > 10 ? 'bg-green-100 text-green-700' : p.stock > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {p.stock > 10 ? 'In Stock' : p.stock > 0 ? 'Low Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button onClick={() => deleteProduct(p._id)} className="text-red-500 hover:text-red-700 text-xs font-medium hover:underline">Remove</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAdd(false)} />
          <div className="relative bg-white rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#1a1c1c]">Add New Product</h2>
              <button onClick={() => setShowAdd(false)}><span className="material-symbols-outlined">close</span></button>
            </div>
            <form onSubmit={addProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'name', label: 'Product Name *', placeholder: 'Floral Midi Dress' },
                { key: 'brand', label: 'Brand *', placeholder: 'ZARA' },
                { key: 'sku', label: 'SKU *', placeholder: 'ZARA-001' },
                { key: 'price', label: 'Price (₹) *', placeholder: '1499', type: 'number' },
                { key: 'mrp', label: 'MRP (₹) *', placeholder: '2999', type: 'number' },
                { key: 'stock', label: 'Stock *', placeholder: '50', type: 'number' },
              ].map(f => (
                <div key={f.key} className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">{f.label}</label>
                  <input type={f.type || 'text'} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder} required
                    className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
                </div>
              ))}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Category *</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041] bg-white">
                  {['Men', 'Women', 'Kids', 'Beauty', 'Home & Living', 'Accessories'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Image URLs (comma-separated)</label>
                <input value={form.images} onChange={e => setForm(p => ({ ...p, images: e.target.value }))}
                  placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041]" />
              </div>
              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest">Description *</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={3} required placeholder="Product description..."
                  className="border border-[#e2e2e2] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#b90041] resize-none" />
              </div>
              <div className="md:col-span-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAdd(false)} className="border border-[#e2e2e2] text-[#1a1c1c] font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded hover:bg-[#f3f3f4] transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
                  {saving ? 'Adding...' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
