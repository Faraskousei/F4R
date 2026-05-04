import { motion } from 'framer-motion'
import { FileText, ArrowRight } from 'lucide-react'

export default function HeroCard({ stats, setActivePage }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="card-ref p-8 relative overflow-hidden flex items-center justify-between min-h-[220px]"
    >
      <div className="space-y-4 relative z-10">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#5e5873]">Halo, Super Admin 👋</h2>
          <p className="text-sm text-[#b9b9c3] font-medium">
            Sistem pengelolaan surat dinas berjalan dengan baik hari ini.
          </p>
        </div>
        
        <div className="pt-2">
          <p className="text-[11px] font-bold text-[#b9b9c3] uppercase tracking-wider mb-1">Total Aktivitas Bulan Ini</p>
          <div className="flex items-end gap-3">
             <h3 className="text-4xl font-extrabold text-[#7367f0] leading-none">{stats.thisMonth}</h3>
             <span className="text-[11px] font-bold text-[#28c76f] bg-[#28c76f1a] px-2 py-0.5 rounded-full">+12.5%</span>
          </div>
        </div>

        <button 
          onClick={() => setActivePage('rekap')}
          className="mt-4 px-6 py-2.5 bg-[#7367f0] text-white text-xs font-bold rounded-lg shadow-[0_8px_25px_-8px_#7367f0] hover:shadow-[0_12px_25px_-8px_#7367f0] transition-all flex items-center gap-2"
        >
          Lihat Aktivitas <ArrowRight size={14} />
        </button>
      </div>

      {/* Decorative Icon */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 opacity-[0.05] pointer-events-none">
        <FileText size={240} className="text-[#7367f0]" />
      </div>
    </motion.div>
  )
}
