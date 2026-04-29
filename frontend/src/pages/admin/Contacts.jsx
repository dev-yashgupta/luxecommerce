import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  New: 'bg-blue-100 text-blue-700',
  'In Progress': 'bg-yellow-100 text-yellow-700',
  Resolved: 'bg-green-100 text-green-700',
}

export default function AdminContacts() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [reply, setReply] = useState('')
  const [updating, setUpdating] = useState(false)
  const [filter, setFilter] = useState('')

  useEffect(() => { fetchContacts() }, [])

  const fetchContacts = () => {
    setLoading(true)
    api.get('/admin/contacts')
      .then(r => setContacts(r.data.contacts))
      .catch(() => toast.error('Failed to load contacts'))
      .finally(() => setLoading(false))
  }

  const openContact = (c) => {
    setSelected(c)
    setReply(c.reply || '')
    // Mark as In Progress if New
    if (c.status === 'New') updateStatus(c._id, 'In Progress', false)
  }

  const updateStatus = async (id, status, showToast = true) => {
    try {
      const { data } = await api.put(`/admin/contacts/${id}`, { status })
      setContacts(prev => prev.map(c => c._id === id ? data.contact : c))
      if (selected?._id === id) setSelected(data.contact)
      if (showToast) toast.success(`Marked as ${status}`)
    } catch { if (showToast) toast.error('Error updating status') }
  }

  const sendReply = async () => {
    if (!reply.trim()) { toast.error('Reply cannot be empty'); return }
    setUpdating(true)
    try {
      const { data } = await api.put(`/admin/contacts/${selected._id}`, { reply, status: 'Resolved' })
      setContacts(prev => prev.map(c => c._id === selected._id ? data.contact : c))
      setSelected(data.contact)
      toast.success('Reply saved & marked as Resolved')
    } catch { toast.error('Error saving reply') }
    finally { setUpdating(false) }
  }

  const filtered = contacts.filter(c => !filter || c.status === filter)

  const stats = {
    total: contacts.length,
    new: contacts.filter(c => c.status === 'New').length,
    inProgress: contacts.filter(c => c.status === 'In Progress').length,
    resolved: contacts.filter(c => c.status === 'Resolved').length,
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1a1c1c]">Contact Messages</h1>
        <p className="text-sm text-[#5b4042] mt-1">Manage customer enquiries and support requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total', val: stats.total, icon: 'mail', color: 'text-[#b90041] bg-[#b90041]/10' },
          { label: 'New', val: stats.new, icon: 'mark_email_unread', color: 'text-blue-600 bg-blue-100' },
          { label: 'In Progress', val: stats.inProgress, icon: 'pending', color: 'text-yellow-600 bg-yellow-100' },
          { label: 'Resolved', val: stats.resolved, icon: 'mark_email_read', color: 'text-green-600 bg-green-100' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-[#e2e2e2] rounded-xl p-5 shadow-sm">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${s.color}`}>
              <span className="material-symbols-outlined text-[18px]">{s.icon}</span>
            </div>
            <p className="text-2xl font-bold text-[#1a1c1c]">{loading ? '—' : s.val}</p>
            <p className="text-xs text-[#5b4042] mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-6">
        {/* List */}
        <div className="flex-1 min-w-0">
          {/* Filter */}
          <div className="bg-white border border-[#e2e2e2] rounded-xl p-4 mb-4 flex gap-2 flex-wrap">
            {['', 'New', 'In Progress', 'Resolved'].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${filter === s ? 'bg-[#b90041] text-white' : 'bg-[#f3f3f4] text-[#5b4042] hover:bg-[#e2e2e2]'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#e2e2e2] rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-[#f3f3f4] rounded animate-pulse" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-16 text-center text-[#5b4042]">
                <span className="material-symbols-outlined text-5xl text-[#e2e2e2] block mb-3">inbox</span>
                No messages found
              </div>
            ) : (
              filtered.map(c => (
                <div key={c._id}
                  onClick={() => openContact(c)}
                  className={`flex items-start gap-4 p-4 border-b border-[#f3f3f4] last:border-0 cursor-pointer transition-colors ${selected?._id === c._id ? 'bg-[#b90041]/5 border-l-2 border-l-[#b90041]' : 'hover:bg-[#f9f9f9]'}`}>
                  <div className="w-9 h-9 rounded-full bg-[#b90041]/10 text-[#b90041] font-bold text-sm flex items-center justify-center shrink-0">
                    {c.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <p className={`text-sm font-bold text-[#1a1c1c] truncate ${c.status === 'New' ? '' : 'font-medium'}`}>{c.name}</p>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${STATUS_COLORS[c.status]}`}>{c.status}</span>
                    </div>
                    <p className="text-xs text-[#5b4042] truncate">{c.subject}</p>
                    <p className="text-xs text-[#5b4042] mt-0.5">{new Date(c.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="w-[420px] shrink-0 bg-white border border-[#e2e2e2] rounded-xl shadow-sm p-6 self-start sticky top-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-[#1a1c1c]">{selected.name}</h3>
                <p className="text-xs text-[#5b4042]">{selected.email}</p>
              </div>
              <button onClick={() => setSelected(null)}>
                <span className="material-symbols-outlined text-[#5b4042] hover:text-[#1a1c1c]">close</span>
              </button>
            </div>

            <div className="mb-4 pb-4 border-b border-[#e2e2e2]">
              <p className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-1">Subject</p>
              <p className="text-sm text-[#1a1c1c]">{selected.subject}</p>
            </div>

            <div className="mb-4 pb-4 border-b border-[#e2e2e2]">
              <p className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Message</p>
              <p className="text-sm text-[#5b4042] leading-relaxed whitespace-pre-wrap">{selected.message}</p>
            </div>

            <div className="mb-4 pb-4 border-b border-[#e2e2e2]">
              <p className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Status</p>
              <div className="flex gap-2">
                {['New', 'In Progress', 'Resolved'].map(s => (
                  <button key={s} onClick={() => updateStatus(selected._id, s)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${selected.status === s ? 'bg-[#b90041] text-white' : 'bg-[#f3f3f4] text-[#5b4042] hover:bg-[#e2e2e2]'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-[#1a1c1c] uppercase tracking-widest mb-2">Reply / Notes</p>
              <textarea value={reply} onChange={e => setReply(e.target.value)} rows={4}
                placeholder="Write a reply or internal note..."
                className="w-full border border-[#e2e2e2] rounded px-3 py-2 text-sm text-[#1a1c1c] focus:outline-none focus:border-[#b90041] resize-none mb-3" />
              <button onClick={sendReply} disabled={updating}
                className="w-full bg-[#b90041] text-white font-bold text-xs uppercase tracking-widest py-2.5 rounded hover:bg-[#df2457] transition-colors disabled:opacity-60">
                {updating ? 'Saving...' : 'Save Reply & Resolve'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
