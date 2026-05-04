import { motion } from 'framer-motion'
import { FileSearch, Sparkles } from 'lucide-react'

export default function WelcomeCard({ userName, setActivePage }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-light p-8 rounded-3xl relative overflow-hidden flex flex-col justify-center min-h-[220px]"
    >
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl" />
      
      <div className="relative z-10 space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-slate-800">Halo, {userName} 👋</h2>
          <Sparkles size={20} className="text-amber-400" />
        </div>
        <p className="text-slate-500 text-sm leading-relaxed max-w-sm font-medium">
          Sistem pengelolaan surat dinas berjalan dengan baik hari ini. Pantau dan kelola pengajuan surat dengan lebih efisien.
        </p>
        <button 
          onClick={() => setActivePage('rekap')}
          className="w-fit px-6 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          Lihat Aktivitas <FileSearch size={14} />
        </button>
      </div>

      <div className="absolute right-8 bottom-8 opacity-10">
        <FileSearch size={80} className="text-slate-900" />
      </div>
    </motion.div>
  )
}
