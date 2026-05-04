import { motion } from 'framer-motion'
import { Calendar, ShieldCheck, ArrowUpRight, Zap } from 'lucide-react'

export default function HeroSection({ setActivePage }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative p-10 rounded-[40px] overflow-hidden glass-card glow-emerald bg-grid"
    >
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full -mr-20 -mt-20 animate-pulse-glow" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full -ml-20 -mb-20" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
        <div className="flex-1 space-y-6 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Sistem Aktif
            </span>
            <span className="text-slate-500 text-xs font-bold flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5">
              <Calendar size={14} className="text-emerald-500" /> 
              {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              E-Surat <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Perindustrian</span>
            </h1>
            <p className="text-slate-400 text-base md:text-lg max-w-xl font-medium leading-relaxed">
              Platform manajemen persuratan dinas modern. Otomasi penomoran, persetujuan real-time, dan arsip digital dalam satu dashboard premium.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActivePage('pengajuan')}
              className="px-8 py-4 rounded-2xl bg-emerald-500 text-white font-black text-sm shadow-2xl shadow-emerald-500/30 hover:bg-emerald-400 transition-all flex items-center gap-2 group"
            >
              Mulai Pengajuan <ArrowUpRight size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </motion.button>
            
            <button className="px-8 py-4 rounded-2xl bg-white/5 text-slate-300 font-bold text-sm hover:bg-white/10 transition-all border border-white/10 flex items-center gap-2">
              <Zap size={18} className="text-amber-500" /> Panduan Cepat
            </button>
          </div>
        </div>

        {/* Visual Element */}
        <div className="hidden lg:block relative shrink-0">
          <motion.div 
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="w-64 h-64 rounded-[48px] bg-gradient-to-br from-emerald-500 to-cyan-500 p-1 shadow-2xl shadow-emerald-500/20"
          >
            <div className="w-full h-full rounded-[44px] bg-[#0f172a] flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-grid opacity-20" />
              <ShieldCheck size={80} className="text-emerald-500 relative z-10" />
              <div className="absolute bottom-6 left-0 right-0 text-center">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Verified Secure</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
