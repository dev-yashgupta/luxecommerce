import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function AdminLogin() {
  const { adminLogin, isLoggedIn, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Already logged in as admin → go to dashboard
  if (isLoggedIn && isAdmin) {
    navigate('/admin', { replace: true })
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { toast.error('Email and password required'); return }
    setLoading(true)
    try {
      await adminLogin(form.email, form.password)
      toast.success('Welcome, Admin!')
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid admin credentials')
    } finally { setLoading(false) }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-slate-950 px-4"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-950 to-slate-950" />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="text-2xl font-black tracking-tighter text-white">
              LUXECOMMERCE
            </Link>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="w-8 h-8 rounded-lg bg-[#b90041]/20 border border-[#b90041]/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-[#b90041] text-[18px]">admin_panel_settings</span>
              </div>
              <p className="text-slate-400 text-sm font-medium">Admin Portal</p>
            </div>
          </div>

          <h1 className="text-xl font-bold text-white mb-1">Sign in to Dashboard</h1>
          <p className="text-slate-400 text-sm mb-2">Authorized personnel only</p>
          <p className="text-slate-400 text-sm">Email:- admin@luxecommerce.com</p>
          <p className="text-slate-400 text-sm mb-2">Password:- Admin@123</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Admin Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="admin@luxecommerce.com"
                autoComplete="email"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-[#b90041]/60 focus:bg-white/8 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 pr-11 text-white placeholder-slate-500 text-sm outline-none focus:border-[#b90041]/60 focus:bg-white/8 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#b90041] hover:bg-[#df2457] text-white font-bold py-3.5 rounded-lg transition-colors uppercase tracking-widest text-sm disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  Access Dashboard
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <Link
              to="/login"
              className="text-slate-500 hover:text-slate-300 text-sm transition-colors flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to customer login
            </Link>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-slate-600 text-xs mt-6">
          This area is restricted to authorized administrators only.
        </p>
      </div>
    </div>
  )
}
