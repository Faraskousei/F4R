import { FileText, CheckCircle, Clock, XCircle } from 'lucide-react'

export default function SummaryStats({ stats }) {
  const items = [
    { label: 'Total Surat', value: stats.total, icon: FileText, color: '#7367f0', bg: '#7367f01a' },
    { label: 'Disetujui', value: stats.approved, icon: CheckCircle, color: '#28c76f', bg: '#28c76f1a' },
    { label: 'Diproses', value: stats.pending, icon: Clock, color: '#00cfe8', bg: '#00cfe81a' },
    { label: 'Ditolak', value: stats.rejected, icon: XCircle, color: '#ea5455', bg: '#ea54551a' },
  ]

  return (
    <div className="card-ref p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-sm font-bold text-[#5e5873]">Ringkasan Statistik</h3>
        <span className="text-[10px] font-medium text-[#b9b9c3]">Update terbaru</span>
      </div>
      
      <div className="grid grid-cols-2 gap-y-8 flex-1">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-4">
            <div className="icon-circle shrink-0" style={{ backgroundColor: item.bg, color: item.color }}>
              <item.icon size={18} />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#5e5873] leading-none">{item.value}</p>
              <p className="text-[11px] font-medium text-[#b9b9c3] mt-1 uppercase tracking-tight">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
