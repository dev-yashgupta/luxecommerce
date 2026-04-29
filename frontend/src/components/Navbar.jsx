import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { isLoggedIn, logout, isAdmin } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/products?search=${encodeURIComponent(search.trim())}`)
  }

  const categories = ['MEN', 'WOMEN', 'KIDS', 'HOME & LIVING', 'BEAUTY']

  return (
    <header className="bg-white fixed top-0 w-full z-50 border-b border-slate-100 shadow-[0px_4px_12px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between px-6 md:px-12 h-20 max-w-[1600px] mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-8 md:gap-12">
          <Link to="/" className="text-2xl font-black text-slate-800 tracking-tighter">LUXECOMMERCE</Link>
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 h-20">
            {categories.map(cat => (
              <Link
                key={cat}
                to={`/products?category=${cat === 'HOME & LIVING' ? 'Home & Living' : cat.charAt(0) + cat.slice(1).toLowerCase()}`}
                className="uppercase text-xs font-bold tracking-widest text-slate-800 hover:text-[#b90041] hover:bg-slate-50 transition-all duration-200 h-full flex items-center px-2"
              >
                {cat}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4 md:gap-8">
          {/* Search */}
          <form onSubmit={handleSearch} className="relative hidden lg:block w-80">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#f3f3f4] border border-[#e2e2e2] text-[#1a1c1c] rounded px-10 py-2 focus:outline-none focus:border-[#1a1c1c] focus:bg-white transition-colors placeholder:text-slate-400 text-sm"
              placeholder="Search for products, brands and more"
            />
          </form>

          {/* Icons */}
          <div className="flex items-center gap-4 md:gap-6">
            {isLoggedIn ? (
              <Link to="/profile" className="flex flex-col items-center gap-1 text-[#1a1c1c] hover:text-[#b90041] transition-colors">
                <span className="material-symbols-outlined text-[24px]">person</span>
                <span className="text-[10px] font-bold hidden md:block">Profile</span>
              </Link>
            ) : (
              <Link to="/login" className="flex flex-col items-center gap-1 text-[#1a1c1c] hover:text-[#b90041] transition-colors">
                <span className="material-symbols-outlined text-[24px]">login</span>
                <span className="text-[10px] font-bold hidden md:block">Login</span>
              </Link>
            )}
            <Link to="/wishlist" className="flex flex-col items-center gap-1 text-[#1a1c1c] hover:text-[#b90041] transition-colors">
              <span className="material-symbols-outlined text-[24px]">favorite</span>
              <span className="text-[10px] font-bold hidden md:block">Wishlist</span>
            </Link>
            <Link to="/cart" className="flex flex-col items-center gap-1 text-[#1a1c1c] hover:text-[#b90041] transition-colors relative">
              <span className="material-symbols-outlined text-[24px]">shopping_bag</span>
              <span className="text-[10px] font-bold hidden md:block">Bag</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-[#b90041] text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold">{cartCount}</span>
              )}
            </Link>
            {isAdmin && (
              <Link to="/admin" className="hidden md:flex flex-col items-center gap-1 text-[#b90041] hover:text-[#df2457] transition-colors">
                <span className="material-symbols-outlined text-[24px]">admin_panel_settings</span>
                <span className="text-[10px] font-bold">Admin</span>
              </Link>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-slate-800">
            <span className="material-symbols-outlined">{mobileOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 flex flex-col gap-3">
          <form onSubmit={handleSearch} className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
            <input value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-[#f3f3f4] border border-[#e2e2e2] rounded px-9 py-2 text-sm focus:outline-none" placeholder="Search..." />
          </form>
          {categories.map(cat => (
            <Link key={cat} to={`/products?category=${cat}`} onClick={() => setMobileOpen(false)} className="text-sm font-bold uppercase tracking-widest text-slate-700 py-1">{cat}</Link>
          ))}
        </div>
      )}
    </header>
  )
}
