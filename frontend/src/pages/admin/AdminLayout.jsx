import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/orders', label: 'Orders', icon: 'receipt_long' },
  { to: '/admin/products', label: 'Products', icon: 'inventory_2' },
  { to: '/admin/customers', label: 'Customers', icon: 'group' },
  { to: '/admin/contacts', label: 'Contacts', icon: 'mail' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="flex min-h-screen bg-[#f9f9f9]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#e2e2e2] flex flex-col fixed h-full z-40">
        <div className="p-6 border-b border-[#e2e2e2]">
          <NavLink to="/" className="text-xl font-black tracking-tighter text-[#1a1c1c]">LUXECOMMERCE</NavLink>
          <p className="text-xs text-[#5b4042] mt-1">Admin Panel</p>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#b90041]/10 text-[#b90041] font-semibold' : 'text-[#5b4042] hover:bg-[#f3f3f4] hover:text-[#1a1c1c]'
                }`
              }
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#e2e2e2]">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-[#b90041]/10 text-[#b90041] flex items-center justify-center font-bold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1c1c]">{user?.name}</p>
              <p className="text-xs text-[#5b4042]">Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-64">
        <Outlet />
      </div>
    </div>
  )
}
