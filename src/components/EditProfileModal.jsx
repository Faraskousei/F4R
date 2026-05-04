import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, UserCog, AlertCircle, CheckCircle2 } from 'lucide-react'
import useSuratStore from '../store/suratStore'

export default function EditProfileModal({ onClose }) {
  const { user, updateProfile, savedBidangOptions, savedSeksiOptions } = useSuratStore()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [bidang, setBidang] = useState(user?.bidang || '')
  const [seksi, setSeksi] = useState(user?.seksi || '')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Default options + saved custom options
  const defaultBidangOptions = ['PERINDUSTRIAN', 'PERDAGANGAN', 'TERTIB NIAGA']
  const defaultSeksiOptions = ['sarpras-industri', 'kppi', 'psdi', 'perdagangan', 'tertibniaga', 'semua']

  const bidangOptions = [...new Set([...defaultBidangOptions, ...(savedBidangOptions || [])])]
  const seksiOptions = [...new Set([...defaultSeksiOptions, ...(savedSeksiOptions || [])])]

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Nama tidak boleh kosong.')
      return
    }

    const result = updateProfile(user.username, {
      name: name.trim(),
      email: email.trim(),
      bidang: bidang.trim(),
      seksi: seksi.trim(),
    })

    if (result.success) {
      setSuccess(true)
      setTimeout(() => onClose(), 1500)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative z-10 w-full max-w-md glass-dark rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
              <UserCog size={18} />
            </div>
            <h3 className="font-black text-white text-sm">Isi Data Diri</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nama */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Lengkap</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama"
              className="w-full h-11 bg-white/5 border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-600 font-medium"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contoh@email.com"
              className="w-full h-11 bg-white/5 border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-600 font-medium"
            />
          </div>

          {/* Bidang - Combo (select + custom input) */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Bidang</label>
            <div className="flex gap-2">
              <select
                value={bidangOptions.includes(bidang) ? bidang : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') setBidang(e.target.value)
                }}
                className="w-1/2 h-11 bg-white/5 border border-white/5 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none font-medium"
              >
                {bidangOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
                {!bidangOptions.includes(bidang) && bidang && (
                  <option value="__custom__">Lainnya...</option>
                )}
              </select>
              <input
                type="text"
                value={bidang}
                onChange={(e) => setBidang(e.target.value)}
                placeholder="atau ketik baru"
                className="w-1/2 h-11 bg-white/5 border border-white/5 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-600 font-medium"
              />
            </div>
          </div>

          {/* Seksi - Combo (select + custom input) */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Seksi</label>
            <div className="flex gap-2">
              <select
                value={seksiOptions.includes(seksi) ? seksi : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') setSeksi(e.target.value)
                }}
                className="w-1/2 h-11 bg-white/5 border border-white/5 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none font-medium"
              >
                {seksiOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
                {!seksiOptions.includes(seksi) && seksi && (
                  <option value="__custom__">Lainnya...</option>
                )}
              </select>
              <input
                type="text"
                value={seksi}
                onChange={(e) => setSeksi(e.target.value)}
                placeholder="atau ketik baru"
                className="w-1/2 h-11 bg-white/5 border border-white/5 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-600 font-medium"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-2 text-rose-400 text-xs items-center">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex gap-2 text-emerald-400 text-xs items-center">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Data diri berhasil disimpan!</span>
            </div>
          )}

          <button
            type="submit"
            disabled={success}
            className="w-full py-3 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 border border-blue-500/10 font-bold text-xs uppercase tracking-widest transition-all disabled:opacity-50"
          >
            Simpan Data Diri
          </button>
        </form>
      </motion.div>
    </div>
  )
}
