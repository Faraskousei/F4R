import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  Activity,
  FileText,
  Clock,
  ShieldAlert,
  Filter
} from 'lucide-react'
import useSuratStore from '../store/suratStore'
import { formatTanggal } from '../utils/constants'
import { cn } from '../utils/cn'

export default function Log() {
  const { systemLogs, user } = useSuratStore()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('ALL')

  if (user?.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldAlert size={64} className="text-rose-500 mb-6 opacity-20" />
        <h2 className="text-2xl font-bold text-main">Akses Ditolak</h2>
        <p className="text-muted mt-2 font-medium">Halaman ini hanya dapat diakses oleh Admin.</p>
      </div>
    )
  }

  const filteredData = useMemo(() => {
    let res = [...(systemLogs || [])]
    
    // Filter by Type
    if (filterType !== 'ALL') {
      res = res.filter(s => s.action === filterType)
    }

    // Filter by Search
    if (search) {
      const q = search.toLowerCase()
      res = res.filter(s => 
        (s.action && s.action.toLowerCase().includes(q)) ||
        (s.description && s.description.toLowerCase().includes(q)) ||
        (s.user && s.user.toLowerCase().includes(q))
      )
    }
    res.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    return res
  }, [systemLogs, search, filterType])

  const getActionColor = (action) => {
    switch(action) {
      case 'PENGAJUAN': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'APPROVAL': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'PENOLAKAN': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'GENERATOR': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
      default: return 'text-muted bg-gray-500/10 border-gray-500/20';
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-main tracking-tight flex items-center gap-3">
             <Activity className="text-primary" size={28} />
             Log <span className="text-primary">Aktivitas</span>
          </h2>
          <p className="text-muted text-sm font-medium mt-1">Monitoring sistem dan penggunaan generator secara real-time.</p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card-base p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'PENGAJUAN', 'APPROVAL', 'PENOLAKAN', 'GENERATOR'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
                filterType === type 
                  ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                  : "bg-bg-muted text-muted border-border-color hover:text-main"
              )}
            >
              {type === 'ALL' ? 'Semua Log' : type}
            </button>
          ))}
        </div>

        <div className="h-px bg-border-color" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted transition-colors" size={16} />
            <input 
              type="text" placeholder="Cari aktivitas, user, atau aksi..." 
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full h-10 bg-bg-muted border border-border-color rounded-xl pl-12 pr-4 text-xs font-bold text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted/50"
            />
          </div>

          <div className="flex items-center justify-end gap-3 text-muted text-[10px] font-bold uppercase tracking-wider">
            <Filter size={14} className="text-primary" />
            <span>{filteredData.length} Activities Found</span>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="card-base overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-muted/50">
                <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider border-b border-border-color">Waktu</th>
                <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider border-b border-border-color">User</th>
                <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider border-b border-border-color">Aksi</th>
                <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-wider border-b border-border-color">Detail</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <FileText size={40} className="text-muted/20" />
                      <p className="text-muted text-[11px] font-bold uppercase tracking-wider italic">Tidak ada catatan aktivitas</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((s, i) => (
                  <motion.tr 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.01 }}
                    key={s.id} className="hover:bg-bg-muted/50 transition-colors border-b border-border-color last:border-0 group"
                  >
                    <td className="px-6 py-4 text-[11px] font-bold text-muted whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock size={12} />
                        {new Date(s.timestamp).toLocaleString('id-ID', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute:'2-digit'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center text-primary text-[10px] font-black">
                          {s.user?.substring(0, 1).toUpperCase()}
                        </div>
                        <span className="text-[11px] font-black text-main tracking-wide uppercase">
                          {s.user}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border ${getActionColor(s.action)}`}>
                        {s.action}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-[11px] font-bold text-muted leading-relaxed group-hover:text-main transition-colors">
                        {s.description}
                      </p>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
