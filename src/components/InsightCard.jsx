import { motion } from 'framer-motion'
import { Sparkles, TrendingUp, Info, CheckCircle2 } from 'lucide-react'
import { useMemo } from 'react'

export default function InsightCard({ daftarSurat }) {
  const insight = useMemo(() => {
    const pendingCount = daftarSurat.filter(s => s.status === 'pending').length
    if (pendingCount > 0) {
      return {
        title: "Perlu Perhatian",
        text: `Terdapat ${pendingCount} pengajuan baru menunggu persetujuan Anda hari ini.`,
        icon: Info,
        color: "text-amber-400",
        bg: "bg-amber-500/10"
      }
    }
    return {
      title: "Insight Hari Ini",
      text: "Seksi Sarpras Industri paling aktif minggu ini. Pekerjaan Anda semua sudah beres! 🎉",
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10"
    }
  }, [daftarSurat])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6 rounded-3xl relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Sparkles size={40} className="text-white" />
      </div>
      
      <div className="flex gap-5 items-start">
        <div className={`w-12 h-12 rounded-2xl ${insight.bg} ${insight.color} flex items-center justify-center shrink-0`}>
          <insight.icon size={24} />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-black text-white uppercase tracking-widest">{insight.title}</h4>
          <p className="text-sm text-slate-400 font-medium leading-relaxed">
            {insight.text}
          </p>
        </div>
      </div>
    </motion.div>
  )
}
