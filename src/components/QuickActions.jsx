import { motion } from 'framer-motion'
import { FilePlus, Clock, ClipboardList, Send, ArrowRight } from 'lucide-react'

export default function QuickActions({ setActivePage }) {
  const actions = [
    { id: 'pengajuan', label: 'Buat Pengajuan', icon: FilePlus, color: 'blue', desc: 'Input surat baru' },
    { id: 'approval', label: 'Review Pending', icon: Clock, color: 'blue', desc: 'Cek antrian surat' },
    { id: 'bulk-smtp', label: 'Email Blast', icon: Send, color: 'blue', desc: 'Kirim massal' },
  ]

  return (
    <div className="space-y-6">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Aksi Cepat</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actions.map((action, idx) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActivePage(action.id)}
            className="group relative p-6 rounded-[32px] bg-white border border-slate-100 text-left overflow-hidden shadow-sm hover:shadow-xl transition-all"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-blue-50 text-blue-600 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500">
              <action.icon size={22} />
            </div>
            
            <div className="space-y-1">
              <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                {action.label}
                <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-blue-600" />
              </h4>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-tight">{action.desc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
