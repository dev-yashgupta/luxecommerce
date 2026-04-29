import { useState } from 'react'
import Layout from '../components/Layout'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.subject || !form.message) { toast.error('All fields are required'); return }
    setSending(true)
    try {
      await api.post('/contact', form)
      toast.success("Message sent! We'll get back to you soon. ✉️")
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send') }
    finally { setSending(false) }
  }

  return (
    <Layout>
      <div className="max-w-[1440px] mx-auto px-4 md:px-10 py-12">
        {/* Header */}
        <div className="text-center mb-12 max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-[#1a1c1c] mb-3">Contact Us</h1>
          <p className="text-base text-[#575c67]">We're here to help. Reach out to our customer service team with any questions.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Info */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white border border-[#e2e2e2] p-6 rounded-lg flex flex-col gap-6">
              <h2 className="text-lg font-bold text-[#1a1c1c]">Customer Support</h2>
              {[
                { icon: 'call', label: 'PHONE', val: '1-800-555-0199', href: 'tel:+18005550199' },
                { icon: 'mail', label: 'EMAIL', val: 'support@luxecommerce.com', href: 'mailto:support@luxecommerce.com' },
                { icon: 'schedule', label: 'HOURS', val: 'Mon–Sat: 9AM – 8PM IST' },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#b90041] mt-1">{item.icon}</span>
                  <div>
                    <span className="block font-bold text-xs text-[#575c67] mb-1">{item.label}</span>
                    {item.href ? (
                      <a href={item.href} className="text-base text-[#1a1c1c] hover:text-[#b90041] transition-colors">{item.val}</a>
                    ) : (
                      <span className="text-base text-[#1a1c1c]">{item.val}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#e2e2e2] p-6 rounded-lg flex items-center justify-between group hover:border-[#e3bdc0] hover:shadow-sm transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#b90041]/10 rounded-lg text-[#b90041]">
                  <span className="material-symbols-outlined">help_outline</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#1a1c1c]">FAQ</h3>
                  <p className="text-xs text-[#575c67]">Find quick answers to common questions.</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[#e2e2e2] group-hover:text-[#b90041] transition-colors">arrow_forward</span>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-8 bg-white border border-[#e2e2e2] p-8 rounded-lg">
            <h2 className="text-xl font-bold text-[#1a1c1c] mb-6">Send us a message</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-xs text-[#1a1c1c] uppercase tracking-widest">FULL NAME</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="w-full bg-white border border-[#D4D5D9] rounded p-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#282C3F] transition-colors"
                    placeholder="Jane Doe" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-xs text-[#1a1c1c] uppercase tracking-widest">EMAIL ADDRESS</label>
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full bg-white border border-[#D4D5D9] rounded p-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#282C3F] transition-colors"
                    placeholder="jane@example.com" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-xs text-[#1a1c1c] uppercase tracking-widest">SUBJECT</label>
                <select value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                  className="w-full bg-white border border-[#D4D5D9] rounded p-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#282C3F] transition-colors appearance-none">
                  <option value="">Select a topic</option>
                  <option>Order Status/Tracking</option>
                  <option>Returns & Exchanges</option>
                  <option>Product Information</option>
                  <option>Other Inquiry</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-xs text-[#1a1c1c] uppercase tracking-widest">MESSAGE</label>
                <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  rows={6} placeholder="How can we help you?"
                  className="w-full bg-white border border-[#D4D5D9] rounded p-3 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#282C3F] transition-colors resize-y" />
              </div>
              <button type="submit" disabled={sending}
                className="self-end bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest py-3 px-8 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}
