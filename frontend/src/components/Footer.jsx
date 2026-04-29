import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-slate-50 w-full py-16 border-t border-slate-200 mt-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 px-6 md:px-12 max-w-[1600px] mx-auto">
        <div className="col-span-2 md:col-span-1">
          <span className="text-xl font-black text-slate-900 mb-6 block tracking-tighter">LUXECOMMERCE</span>
          <p className="text-sm text-slate-500 max-w-xs">Curating the finest contemporary fashion for the modern individual.</p>
        </div>
        <div className="flex flex-col gap-4">
          <h4 className="font-bold text-slate-900 uppercase tracking-widest text-xs mb-2">Shop</h4>
          {['Men','Women','Kids','Beauty'].map(c => (
            <Link key={c} to={`/products?category=${c}`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">{c}</Link>
          ))}
        </div>
        <div className="flex flex-col gap-4">
          <h4 className="font-bold text-slate-900 uppercase tracking-widest text-xs mb-2">Account</h4>
          <Link to="/login" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Login / Sign Up</Link>
          <Link to="/profile" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">My Profile</Link>
          <Link to="/orders" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Order History</Link>
          <Link to="/wishlist" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Wishlist</Link>
        </div>
        <div className="flex flex-col gap-4">
          <h4 className="font-bold text-slate-900 uppercase tracking-widest text-xs mb-2">Support</h4>
          <Link to="/contact" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Contact Us</Link>
          <Link to="/contact" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">FAQ</Link>
          <a href="#" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Shipping & Returns</a>
          <a href="#" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Privacy Policy</a>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-slate-200 text-center">
        <p className="text-sm text-slate-500">© 2024 LuxeCommerce. All rights reserved.</p>
      </div>
    </footer>
  )
}
