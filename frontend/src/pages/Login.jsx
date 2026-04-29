import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, register, isLoggedIn, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)

  // Redirect if already logged in
  if (isLoggedIn) {
    navigate(isAdmin ? '/admin' : '/', { replace: true })
    return null
  }

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({ name: '', email: '', phone: '', password: '' })

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!loginForm.email || !loginForm.password) { toast.error('Email and password required'); return }
    setLoading(true)
    try {
      const user = await login(loginForm.email, loginForm.password)
      toast.success('Welcome back!')
      navigate(user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    if (!signupForm.name || !signupForm.email || !signupForm.password) { toast.error('All fields required'); return }
    if (signupForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(signupForm.name, signupForm.email, signupForm.password, signupForm.phone)
      toast.success('Account created!')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-white flex" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Left image */}
      <div className="hidden lg:block lg:w-1/2 relative bg-[#e2e2e2]">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC0jIde2MuKkPYocyx5nM_7LW7G2DHjGa4FF1Cc1aAI1nK6ryH4mZOh-uouaM8sRwHzRYyslORvJK9aKx6IYmQrOzyqExbAkIHlenw8XAlTCoVleHM6WHr3W9TsdYsykSOqXIR3NFxQbwl9xnw11soKwhT2_h48xAPMxxAEnJKMvi2LsT6w2GktR9LE0BmLkiUv4DU2cci6KhEBbFL2EKOJ28svc5e9xXhV9H7CH5Bz5oCmrRfJMUPO3oqxkXMbuk575qURJy1CZG_E"
          alt="Fashion"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Right form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link to="/" className="text-3xl font-bold text-[#b90041] tracking-tight">LuxeCommerce</Link>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[#e2e2e2] mb-8">
            {['login', 'signup'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 pb-4 text-center font-bold border-b-2 transition-colors focus:outline-none capitalize ${
                  tab === t ? 'text-[#b90041] border-[#b90041]' : 'text-[#5b4042] border-transparent font-medium'
                }`}
              >
                {t === 'login' ? 'Login' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Login Form */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#1a1c1c] mb-2">Email</label>
                <input
                  type="email" value={loginForm.email}
                  onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))}
                  className="w-full border border-[#e2e2e2] focus:border-[#b90041] rounded px-4 py-3 text-[#1a1c1c] outline-none transition-colors text-sm"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1a1c1c] mb-2">Password</label>
                <input
                  type="password" value={loginForm.password}
                  onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                  className="w-full border border-[#e2e2e2] focus:border-[#b90041] rounded px-4 py-3 text-[#1a1c1c] outline-none transition-colors text-sm"
                  placeholder="Enter your password"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full bg-[#b90041] text-white font-bold py-3.5 rounded hover:bg-[#df2457] transition-colors uppercase tracking-wider text-sm disabled:opacity-60"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
              <p className="text-center text-xs text-[#5b4042]">
                Admin?{' '}
                <Link to="/admin/login" className="text-[#b90041] font-bold hover:underline">
                  Go to Admin Portal →
                </Link>
              </p>
            </form>
          )}

          {/* Signup Form */}
          {tab === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#1a1c1c] mb-2">Full Name</label>
                <input
                  type="text" value={signupForm.name}
                  onChange={e => setSignupForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full border border-[#e2e2e2] focus:border-[#b90041] rounded px-4 py-3 text-[#1a1c1c] outline-none transition-colors text-sm"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1a1c1c] mb-2">Email</label>
                <input
                  type="email" value={signupForm.email}
                  onChange={e => setSignupForm(p => ({ ...p, email: e.target.value }))}
                  className="w-full border border-[#e2e2e2] focus:border-[#b90041] rounded px-4 py-3 text-[#1a1c1c] outline-none transition-colors text-sm"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1a1c1c] mb-2">Phone (optional)</label>
                <input
                  type="tel" value={signupForm.phone}
                  onChange={e => setSignupForm(p => ({ ...p, phone: e.target.value }))}
                  className="w-full border border-[#e2e2e2] focus:border-[#b90041] rounded px-4 py-3 text-[#1a1c1c] outline-none transition-colors text-sm"
                  placeholder="10-digit mobile number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1a1c1c] mb-2">Password</label>
                <input
                  type="password" value={signupForm.password}
                  onChange={e => setSignupForm(p => ({ ...p, password: e.target.value }))}
                  className="w-full border border-[#e2e2e2] focus:border-[#b90041] rounded px-4 py-3 text-[#1a1c1c] outline-none transition-colors text-sm"
                  placeholder="Create a password (min 6 chars)"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full bg-[#b90041] text-white font-bold py-3.5 rounded hover:bg-[#df2457] transition-colors uppercase tracking-wider text-sm disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="relative mt-10 mb-8">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#e2e2e2]" /></div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-[#5b4042]">Or continue with</span>
            </div>
          </div>

          {/* Social */}
          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 w-full border border-[#e2e2e2] rounded py-2.5 hover:bg-[#e2e2e2]/20 transition-colors text-[#1a1c1c] font-medium text-sm">
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Google
            </button>
            <button className="flex items-center justify-center gap-2 w-full border border-[#e2e2e2] rounded py-2.5 hover:bg-[#e2e2e2]/20 transition-colors text-[#1a1c1c] font-medium text-sm">
              <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              Facebook
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-[#5b4042]">
              By continuing, you agree to LuxeCommerce's{' '}
              <a href="#" className="text-[#b90041] hover:underline font-medium">Terms of Use</a> &{' '}
              <a href="#" className="text-[#b90041] hover:underline font-medium">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
