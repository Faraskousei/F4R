import { motion, AnimatePresence } from 'framer-motion'
import { 
  CheckCircle2, 
  Clock, 
  User, 
  Calendar, 
  Inbox, 
  ArrowRight,
  Layers,
  LifeBuoy,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  XCircle
} from 'lucide-react'
import { useState } from 'react'
import useSuratStore from '../store/suratStore'
import { formatTanggal, SEKSI_LIST, SMTP_LIST } from '../utils/constants'
import { cn } from '../utils/cn'
import toast from 'react-hot-toast'
import GuideModal from '../components/GuideModal'
import CustomSelect from '../components/CustomSelect'

export default function Approval() {
  const { daftarSurat, accSurat, tolakSurat } = useSuratStore()
  const [showGuide, setShowGuide] = useState(false)
  const [selectedSmtps, setSelectedSmtps] = useState({}) 
  
  const pendingRequests = daftarSurat.filter(s => s.status === 'pending')

  const handleApprove = async (id) => {
    const smtpId = selectedSmtps[id]
    if (!smtpId) return toast.error('Pilih Email Pengirim terlebih dahulu')
    
    const res = await accSurat(id, smtpId)
    if (res) toast.success(`Surat disetujui! Nomor: ${res}`)
  }

  const handleReject = async (id) => {
    const smtpId = selectedSmtps[id]
    if (!smtpId) return toast.error('Pilih Email Pengirim terlebih dahulu')

    if (confirm('Yakin ingin menolak pengajuan ini?')) {
      await tolakSurat(id, smtpId)
      toast.error('Pengajuan ditolak')
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-main tracking-tight flex items-center gap-3">
             <Clock className="text-amber-500" size={28} />
             Antrian <span className="text-primary">Persetujuan</span>
          </h2>
          <p className="text-muted text-sm font-medium mt-1">Review dan berikan persetujuan untuk pengajuan nomor surat.</p>
        </div>

        <div className="flex items-center gap-1 bg-bg-muted p-1 rounded-xl border border-border-color">
           <button className="px-5 py-1.5 bg-bg-card text-main rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm">
             Pending ({pendingRequests.length})
           </button>
           <button className="px-5 py-1.5 text-muted hover:text-main rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors">
             History
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {pendingRequests.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="py-32 flex flex-col items-center justify-center card-base text-center"
            >
              <div className="w-20 h-20 rounded-2xl bg-bg-muted flex items-center justify-center mx-auto mb-6">
                <Inbox size={40} strokeWidth={1} className="text-muted/30" />
              </div>
              <h3 className="text-xl font-bold text-main mb-2">Semua Beres!</h3>
              <p className="text-muted text-sm font-medium max-w-xs mx-auto">Tidak ada pengajuan yang perlu disetujui saat ini.</p>
            </motion.div>
          ) : (
            pendingRequests.map((s, i) => (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="card-base p-6 md:p-8 flex flex-col xl:flex-row gap-8 items-start xl:items-center relative"
              >
                {/* Left side: Info */}
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] font-bold uppercase tracking-wider rounded-lg border border-amber-500/20">
                      Awaiting
                    </span>
                    <span className="text-[10px] font-bold text-muted flex items-center gap-1.5 uppercase tracking-wider">
                      <Calendar size={12} /> {formatTanggal(s.tanggal)}
                    </span>
                    <span className="text-[10px] font-bold text-muted flex items-center gap-1.5 uppercase tracking-wider">
                      <Layers size={12} /> {SEKSI_LIST.find(sl => sl.value === s.seksi)?.label || s.seksi}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-main leading-snug group-hover:text-primary transition-colors">
                    {s.perihal}
                  </h3>

                  <div className="flex flex-wrap items-center gap-6 text-[11px] font-bold text-muted">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-primary" />
                      <span>{s.userEmail || 'User'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle size={14} className="text-primary" />
                      <span className="uppercase tracking-tight text-main">{s.bidang}</span>
                    </div>
                  </div>
                </div>

                {/* Right side: Actions */}
                <div className="w-full xl:w-80 flex flex-col gap-4">
                  <CustomSelect
                    value={selectedSmtps[s.id] || ''}
                    onChange={(val) => setSelectedSmtps(prev => ({ ...prev, [s.id]: val }))}
                    options={SMTP_LIST}
                    placeholder="Pilih Email Pengirim"
                  />
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleReject(s.id)}
                      className="flex-1 h-10 rounded-xl bg-bg-muted text-rose-500 font-bold text-[10px] uppercase tracking-wider border border-border-color hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
                    >
                      Tolak
                    </button>
                    <button
                      onClick={() => handleApprove(s.id)}
                      className="flex-1 h-10 rounded-xl bg-primary text-white font-bold text-[10px] uppercase tracking-wider shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all active:scale-95"
                    >
                      Setujui
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Support Banner */}
      <div className="p-8 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <LifeBuoy size={24} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-main tracking-tight">Perlu bantuan peninjauan?</h3>
            <p className="text-xs text-muted font-medium mt-1">Hubungi tim administrator jika Anda menemukan ketidaksesuaian data.</p>
          </div>
        </div>
        <button 
          onClick={() => setShowGuide(true)}
          className="text-[10px] font-bold text-primary uppercase tracking-wider hover:underline"
        >
          Pelajari Prosedur
        </button>
      </div>

      <AnimatePresence>
        {showGuide && (
          <GuideModal 
            isOpen={showGuide} 
            onClose={() => setShowGuide(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  )
}
