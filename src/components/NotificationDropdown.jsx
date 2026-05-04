import { motion } from 'framer-motion'
import { Bell, CheckCircle, FileText, Receipt, XCircle, Clock, Trash2 } from 'lucide-react'
import useSuratStore from '../store/suratStore'

const getLogIcon = (action) => {
  switch(action) {
    case 'PENGAJUAN': return FileText
    case 'APPROVAL': return CheckCircle
    case 'PENOLAKAN': return XCircle
    case 'GENERATOR': return Receipt
    default: return Bell
  }
}

const getLogColor = (action) => {
  switch(action) {
    case 'PENGAJUAN': return 'text-blue-400 bg-blue-500/10'
    case 'APPROVAL': return 'text-emerald-400 bg-emerald-500/10'
    case 'PENOLAKAN': return 'text-rose-400 bg-rose-500/10'
    case 'GENERATOR': return 'text-violet-400 bg-violet-500/10'
    default: return 'text-slate-400 bg-white/5'
  }
}

const timeAgo = (timestamp) => {
  const now = new Date()
  const then = new Date(timestamp)
  const diffMs = now - then
  const diffMin = Math.floor(diffMs / 60000)
  const diffHrs = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMin < 1) return 'Baru saja'
  if (diffMin < 60) return `${diffMin} menit lalu`
  if (diffHrs < 24) return `${diffHrs} jam lalu`
  return `${diffDays} hari lalu`
}

export default function NotificationDropdown({ onClose }) {
  const { notifications, clearNotifications } = useSuratStore()
  const recentNotifications = notifications || []

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        className="absolute top-14 right-0 w-96 glass-dark p-4 z-50 rounded-3xl shadow-2xl border border-white/10"
      >
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="font-bold text-sm text-white">Notifikasi</h3>
          <div className="flex items-center gap-2">
            {recentNotifications.length > 0 && (
              <>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase">
                  {recentNotifications.length} Terbaru
                </span>
                <button
                  onClick={() => { clearNotifications(); onClose(); }}
                  className="text-[10px] text-rose-400 font-bold bg-rose-500/10 hover:bg-rose-500/20 px-2 py-0.5 rounded-full uppercase transition-all flex items-center gap-1"
                >
                  <Trash2 size={10} /> Hapus
                </button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-1 max-h-80 overflow-y-auto custom-scrollbar">
          {recentNotifications.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <Bell size={32} className="text-slate-700 mb-2" />
              <p className="text-slate-500 text-xs italic">Belum ada aktivitas.</p>
            </div>
          ) : (
            recentNotifications.map((log) => {
              const Icon = getLogIcon(log.action)
              const colorClass = getLogColor(log.action)
              return (
                <div key={log.id} className="flex gap-3 p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${colorClass}`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {log.user} <span className="font-medium text-slate-400">— {log.action}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{log.description}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock size={10} className="text-slate-600" />
                      <p className="text-[10px] text-slate-600 uppercase font-semibold">{timeAgo(log.timestamp)}</p>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {recentNotifications.length > 0 && (
          <button
            onClick={onClose}
            className="w-full mt-4 py-2.5 text-center text-xs font-bold text-slate-500 hover:text-white transition-colors border-t border-white/5 pt-3"
          >
            Tutup
          </button>
        )}
      </motion.div>
    </>
  )
}
