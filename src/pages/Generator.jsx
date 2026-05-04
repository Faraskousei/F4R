import { motion, AnimatePresence } from 'framer-motion'
import { FileArchive, Lock, Sparkles } from 'lucide-react'
import KwitansiForm from '../components/KwitansiForm'
import DOPForm from '../components/DOPForm'
import SuratTugasForm from '../components/SuratTugasForm'
import DocumentGenerator from '../components/DocumentGenerator'
import useSuratStore from '../store/suratStore'

const TAB_TITLES = {
  'gen-kwitansi': 'Kwitansi',
  'gen-dop': 'DOP',
  'gen-surat-tugas': 'Surat Tugas',
  'gen-sppd': 'SPPD',
  'gen-bulk': 'Bulk Generate',
}

export default function Generator({ activeTab = 'gen-kwitansi' }) {
  const { user } = useSuratStore()
  const isSarpras = user?.seksi === 'sarpras-industri'
  const isKppi = user?.seksi === 'kppi'
  const isAdmin = user?.role === 'ADMIN'
  const hasAccess = isAdmin || isSarpras || isKppi

  const LockedView = () => (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <div className="w-20 h-20 rounded-2xl bg-bg-muted border border-border-color flex items-center justify-center text-muted/30 mb-8">
        <Lock size={32} strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-bold text-main mb-2 tracking-tight">Format Belum Tersedia</h3>
      <p className="text-muted text-sm max-w-sm font-medium leading-relaxed">
        Mohon maaf, format dokumen untuk seksi <span className="font-bold text-primary uppercase tracking-wider text-[11px] bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20 ml-1">{user?.name || 'Lainnya'}</span> saat ini belum tersedia dalam sistem.
      </p>
      <div className="mt-8 flex items-center gap-3 px-4 py-2 bg-amber-500/5 rounded-xl border border-amber-500/10">
        <Sparkles size={14} className="text-amber-500" />
        <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Pengembangan Tahap 2</span>
      </div>
    </div>
  )

  const renderContent = () => {
    if (!hasAccess) return <LockedView />

    switch (activeTab) {
      case 'gen-kwitansi':
        return <KwitansiForm />
      case 'gen-dop':
        return <DOPForm />
      case 'gen-surat-tugas':
        return <SuratTugasForm />
      case 'gen-sppd':
        return (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 rounded-2xl bg-bg-muted border border-border-color flex items-center justify-center text-muted/30 mb-8">
              <Lock size={32} strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-main mb-2 tracking-tight">Modul Belum Tersedia</h3>
            <p className="text-muted text-sm max-w-sm font-medium">
              Generator <span className="font-bold text-primary uppercase tracking-wider text-[11px] bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20 ml-1">{TAB_TITLES[activeTab]}</span> sedang dalam tahap finalisasi pengembangan.
            </p>
          </div>
        )
      case 'gen-bulk':
        return <DocumentGenerator />
      default:
        return <KwitansiForm />
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-main tracking-tight flex items-center gap-3">
             <FileArchive className="text-primary" size={28} />
             Generator <span className="text-primary">{TAB_TITLES[activeTab] || 'Dokumen'}</span>
          </h2>
          <p className="text-muted text-sm font-medium mt-1">Sistem pembuatan dokumen otomatis berbasis template dinamis.</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-xl border border-primary/10">
           <Sparkles size={14} className="text-primary" />
           <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Ready to Generate</span>
        </div>
      </div>

      {/* Content Container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3 }}
          className="card-base p-8 md:p-10"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
