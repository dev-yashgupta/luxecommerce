import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import ProductCard from '../components/ProductCard'
import api from '../services/api'

const CATEGORIES = [
  { name: 'Women', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCN5lhTGoanUdXxVy4QyRLHN-EcQQHkLGhlCVK9gKu_OjNMEDRb5wyyy_sjlMcf_hPPJG7sGGt1b001kc-qYxtsh60gfzgGNABcPbnNA97l_J3DbhONDVG7iFxSXGXqBVSRYx9sx5LRB9IEZXLFq_KlUm0bOI8uhbtDyXI_ZfzUEY_i0CkAaEaiq2hbmxaBliFfRfdt8rf8ooBk5qbJRjAqEtAXY36DLJSMrI_P0mnZMYNGy4VBaOB45xdEVIup7nMBtmm6hQH4e5KK' },
  { name: 'Men', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCF0LNpS54hFmPUTwfypHn-tV8xbvnDV52kFjf12ifioi0lYJg9dDKAchAi2o6bdliDliU0Cd3c8RK-8B9YDNZHIixc8whSvM9OuNr1k1fz1wr7wFx-B1d-qSIINSJvuCCWbTi-xxdt3PYG62D3uJXXLShvIbUNP78eeotcxHEZqTjourfDF6JSs2PmmRuEP5VZeCSAGUV-hJB-XLS1UBAgRP6Ugjn71vZjbzUlADnVKZByexM9UGq7cS2gTCtpYDf00DoAeyAz5cAM' },
  { name: 'Accessories', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjvSHdSEv8fTrz5qOGx7fdh7aqHcNItSKRfGUlmUPpaK8sak80wlVB2lMrIv8IM6mufWs_TyAq-Hy1nEv4eGq-ae_G6m2hTtHnyThiVBvpLbQ-4e-V1bpPhIXSwNt1v5tRTrWVm9Ghlx2l3Re_HVKuvRAj81vcXLJ8KibuVnb1-2ia7z0NGVqfH7W5pDU5FtMtSgu8fGX3tYp56d7upKK9Bn5n1thD6ESAQCjaUdZkr79PTys_JVFOCkF_vTtYIf1fM6sN0LJWQEg4' },
  { name: 'Beauty', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDP1MfZcTe5XDrSe-YKpJLywTdAZX4wzoJ7xWAZV6UhF58MSjiQfQN0wsGk8LOw_wCFd-8OBKNip7CeSvL7sVT-1NzRWrTmtXKcFcqpGMirLU6avn2Nbxm9CHhiyJyzGoNbAOcRoTfWWxDhq97AMImMFWoKqZTgTuU_bat34ofYkPfbPf3cTi58L0TtIJ9vB23aazjijPM0um5GrQ2GALYb2KiSpywIlcCYpNd2tUG0L1Zqpma3tQfkv5hQLF29FSzbusnr-lOrpFuX' },
]

export default function Home() {
  const [trending, setTrending] = useState([])

  useEffect(() => {
    api.get('/products?trending=true&limit=8').then(r => setTrending(r.data.products)).catch(() => {})
  }, [])

  return (
    <Layout>
      {/* Hero */}
      <section>
        <div className="relative h-[80vh] min-h-[500px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0jIde2MuKkPYocyx5nM_7LW7G2DHjGa4FF1Cc1aAI1nK6ryH4mZOh-uouaM8sRwHzRYyslORvJK9aKx6IYmQrOzyqExbAkIHlenw8XAlTCoVleHM6WHr3W9TsdYsykSOqXIR3NFxQbwl9xnw11soKwhT2_h48xAPMxxAEnJKMvi2LsT6w2GktR9LE0BmLkiUv4DU2cci6KhEBbFL2EKOJ28svc5e9xXhV9H7CH5Bz5oCmrRfJMUPO3oqxkXMbuk575qURJy1CZG_E')] bg-cover bg-center opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="relative h-full flex flex-col items-center justify-center text-center px-6 max-w-4xl mx-auto">
            <span className="animate-fade-in-up font-bold text-[12px] text-[#ffb2ba] uppercase tracking-[0.3em] mb-6">New Season Collection</span>
            <h1 className="animate-fade-in-up animate-delay-1 text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-tight mb-6">
              Redefine Your <br /><span className="text-[#ffb2ba]">Style</span>
            </h1>
            <p className="animate-fade-in-up animate-delay-2 text-lg md:text-xl text-slate-300 max-w-2xl mb-10">
              Curating the finest contemporary fashion for the modern individual.
            </p>
            <div className="animate-fade-in-up animate-delay-3 flex gap-4">
              <Link to="/products" className="bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-10 py-4 rounded hover:bg-[#df2457] transition-colors shadow-lg">Shop Now</Link>
              <Link to="/products" className="border border-white/40 text-white font-bold text-xs uppercase tracking-widest px-10 py-4 rounded hover:bg-white/10 transition-colors backdrop-blur-sm">Explore</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-[#1a1c1c] mb-3">Shop by Category</h2>
          <p className="text-base text-[#575c67]">Find exactly what you're looking for</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {CATEGORIES.map(cat => (
            <Link key={cat.name} to={`/products?category=${cat.name}`} className="group relative aspect-[3/4] rounded-lg overflow-hidden bg-[#e2e2e2]">
              <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src={cat.img} alt={cat.name} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="text-white font-bold text-xl mb-1">{cat.name}</h3>
                <span className="text-white/80 text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                  Shop Now <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="bg-[#f3f3f4] py-16 md:py-24">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-2xl font-bold text-[#1a1c1c] mb-2">Trending Now</h2>
              <p className="text-base text-[#575c67]">This week's most popular picks</p>
            </div>
            <Link to="/products?trending=true" className="font-bold text-xs text-[#b90041] uppercase tracking-widest hover:underline flex items-center gap-2">
              View All <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
          {trending.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-[#e2e2e2] rounded mb-3" />
                  <div className="h-4 bg-[#e2e2e2] rounded mb-2 w-1/2" />
                  <div className="h-3 bg-[#e2e2e2] rounded mb-2 w-3/4" />
                  <div className="h-3 bg-[#e2e2e2] rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
              {trending.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        <div className="bg-gradient-to-r from-slate-900 to-slate-700 rounded-2xl overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between p-10 md:p-16">
            <div className="mb-8 md:mb-0">
              <span className="font-bold text-xs text-[#ffb2ba] uppercase tracking-[0.2em] mb-3 block">Limited Time Offer</span>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Up to 60% Off</h2>
              <p className="text-slate-300 text-base max-w-md mb-6">Don't miss our biggest sale of the season. Premium brands at unbeatable prices.</p>
              <Link to="/products?minDiscount=40" className="inline-block bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded hover:bg-[#df2457] transition-colors">Shop Sale</Link>
            </div>
            <div className="text-8xl md:text-9xl font-black text-white/10 select-none">60%</div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: 'support_agent', title: '24/7 Support', desc: "We're here to help anytime", to: '/contact' },
            { icon: 'local_shipping', title: 'Track Orders', desc: 'Real-time order tracking', to: '/orders' },
            { icon: 'login', title: 'Login / Sign Up', desc: 'Access your account', to: '/login' },
          ].map(item => (
            <Link key={item.title} to={item.to} className="flex items-center gap-4 p-6 bg-white border border-[#e2e2e2] rounded-xl hover:shadow-md hover:border-[#e3bdc0] transition-all group">
              <div className="p-3 bg-[#b90041]/10 rounded-lg text-[#b90041]">
                <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              </div>
              <div>
                <h3 className="font-bold text-[#1a1c1c] mb-1">{item.title}</h3>
                <p className="text-sm text-[#575c67]">{item.desc}</p>
              </div>
              <span className="material-symbols-outlined ml-auto text-slate-300 group-hover:text-[#b90041] transition-colors">arrow_forward</span>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  )
}
