import { motion } from 'framer-motion'
import { FileText, CheckCircle, Clock, XCircle } from 'lucide-react'

export default function SummaryCard({ stats }) {
  const items = [
    { label: 'Total Surat', value: stats.total, icon: FileText, color: 'blue' },
    { label: 'Surat Disetujui', value: stats.approved, icon: CheckCircle, color: 'emerald' },
    { label: 'Menunggu', value: stats.pending, icon: Clock, color: 'amber' },
    { label: 'Ditolak', value: stats.rejected, icon: XCircle, color: 'rose' },
  ]

  return (
    <div className="card-light p-8 rounded-3xl h-full flex flex-col">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Ringkasan Sistem</h3>
      <div className="grid grid-cols-2 gap-6 flex-1">
        {items.map((item, idx) => (
          <div key={item.label} className="space-y-2">
            <div className={`w-9 h-9 rounded-xl bg-${item.color}-500/10 text-${item.color}-500 flex items-center justify-center`}>
              <item.icon size={18} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 leading-none">{item.value}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
