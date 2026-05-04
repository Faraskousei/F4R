import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import useSuratStore from '../store/suratStore'

export default function ChangePasswordModal({ onClose }) {
  const { user, changePassword } = useSuratStore()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)

    if (!oldPassword || !newPassword || !confirmPassword) {
      setError('Semua field harus diisi.')
      return
    }
    if (newPassword.length < 3) {
      setError('Password baru minimal 3 karakter.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.')
      return
    }

    const result = changePassword(user.username, oldPassword, newPassword)
    if (result.success) {
      setSuccess(true)
      setTimeout(() => onClose(), 1500)
    } else {
      setError(result.error)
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
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <KeyRound size={18} />
            </div>
            <h3 className="font-black text-white text-sm">Ganti Password</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password Lama</label>
            <div className="relative">
              <input
                type={showOld ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full h-11 bg-white/5 border border-white/5 rounded-xl px-4 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
              />
              <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password Baru</label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-11 bg-white/5 border border-white/5 rounded-xl px-4 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Konfirmasi Password Baru</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-11 bg-white/5 border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
            />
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
              <span>Password berhasil diubah!</span>
            </div>
          )}

          <button
            type="submit"
            disabled={success}
            className="w-full py-3 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/10 font-bold text-xs uppercase tracking-widest transition-all disabled:opacity-50"
          >
            Simpan Password Baru
          </button>
        </form>
      </motion.div>
    </div>
  )
}
