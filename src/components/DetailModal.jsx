import { motion, AnimatePresence } from 'framer-motion'
import { X, FileText, User, Calendar, MapPin, Layers, Mail, CheckCircle2, AlertCircle } from 'lucide-react'
import { formatTanggal, SEKSI_LIST } from '../utils/constants'
import { cn } from '../utils/cn'

export default function DetailModal({ surat, onClose, onApprove, onReject, isAdmin }) {
  if (!surat) return null

  const seksiLabel = SEKSI_LIST.find(s => s.value === surat.seksi)?.label || surat.seksi

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" 
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-bg-card border border-border-color rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-border-color flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shadow-sm">
                <FileText size={20} />
              </div>
              <div>
                 <h2 className="text-sm font-black text-main uppercase tracking-widest leading-none mb-1">{surat.nomorSurat || 'Detail Pengajuan'}</h2>
                 <p className="text-[10px] font-bold text-muted uppercase tracking-widest leading-none">Status: <span className={cn(
                   surat.status === 'approved' ? "text-emerald-500" : 
                   surat.status === 'pending' ? "text-amber-500" : "text-rose-500"
                 )}>{surat.status}</span></p>
              </div>
           </div>
           <button 
             onClick={onClose}
             className="w-8 h-8 rounded-lg hover:bg-bg-muted flex items-center justify-center text-muted transition-all"
           >
             <X size={18} />
           </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <InfoItem icon={FileText} label="Perihal" value={surat.perihal} full />
            <InfoItem icon={Layers} label="Seksi / Bidang" value={`${seksiLabel} (${surat.bidang})`} />
            <InfoItem icon={Calendar} label="Tanggal Surat" value={formatTanggal(surat.tanggal)} />
            <InfoItem icon={MapPin} label="Lokasi Tujuan" value={surat.lokasi} />
            <InfoItem icon={User} label="Petugas" value={surat.petugas?.join(', ') || '-'} />
            <InfoItem icon={Mail} label="Pemohon" value={surat.userEmail || '-'} />
          </div>

          <div className="space-y-4 pt-6 border-t border-border-color">
            <h4 className="text-[10px] font-black text-muted uppercase tracking-widest">Riwayat Aktivitas</h4>
            <div className="space-y-4">
              <TimelineItem 
                icon={CheckCircle2} 
                title="Sistem Terverifikasi" 
                time={formatTanggal(surat.createdAt)} 
                desc="Pengajuan masuk ke dalam antrian sistem."
                isLast
              />
            </div>
          </div>
        </div>

        {/* Footer / Actions */}
        {isAdmin && surat.status === 'pending' && (
          <div className="p-6 border-t border-border-color bg-bg-muted/30 flex items-center justify-end gap-3">
            <button 
              onClick={() => { onReject(surat.id); onClose() }}
              className="px-6 py-2 rounded-lg text-rose-500 font-black text-[11px] uppercase tracking-widest border border-rose-100 dark:border-rose-500/20 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
            >
              Tolak
            </button>
            <button 
              onClick={() => { onApprove(surat.id); onClose() }}
              className="px-8 py-2 btn-primary text-[11px] uppercase tracking-widest shadow-lg shadow-primary/20"
            >
              Setujui & ACC
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

function InfoItem({ icon: Icon, label, value, full }) {
  return (
    <div className={cn("space-y-1.5", full ? "md:col-span-2" : "")}>
      <div className="flex items-center gap-2 text-muted">
        <Icon size={14} />
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-sm font-bold text-main leading-relaxed">{value}</p>
    </div>
  )
}

function TimelineItem({ icon: Icon, title, time, desc, isLast }) {
  return (
    <div className="flex gap-4 group">
      <div className="flex flex-col items-center shrink-0">
        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center border border-primary/5">
          <Icon size={14} />
        </div>
        {!isLast && <div className="w-px h-full bg-border-color my-1" />}
      </div>
      <div className="pb-4">
        <div className="flex items-center gap-2 mb-0.5">
          <h5 className="text-[11px] font-black text-main">{title}</h5>
          <span className="text-[9px] text-muted font-bold tracking-tighter">• {time}</span>
        </div>
        <p className="text-[10px] text-muted font-medium leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}
