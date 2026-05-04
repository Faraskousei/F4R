import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, Eye, CheckCircle, ClipboardList, ArrowRight } from 'lucide-react'

export default function GuideModal({ isOpen, onClose }) {
  if (!isOpen) return null

  const steps = [
    {
      title: "Buat Pengajuan",
      desc: "Isi formulir pengajuan surat dengan detail seperti Seksi, Perihal, Lokasi, dan daftar Petugas.",
      icon: Send,
    },
    {
      title: "Tunggu Review",
      desc: "Pengajuan Anda akan masuk ke antrian Admin. Anda dapat memantau statusnya di dashboard.",
      icon: Eye,
    },
    {
      title: "Persetujuan",
      desc: "Jika disetujui, sistem akan otomatis men-generate nomor surat resmi dan mengirim notifikasi email.",
      icon: CheckCircle,
    },
    {
      title: "Arsip & Log",
      desc: "Semua surat yang telah selesai diproses akan tersimpan secara permanen dan tercatat di sistem.",
      icon: ClipboardList,
    }
  ]

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-border-color rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-8 md:p-10 space-y-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-main tracking-tight">Panduan Penggunaan</h2>
              <p className="text-muted text-sm font-medium mt-1">Ikuti langkah berikut untuk mengelola surat dinas.</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 flex items-center justify-center text-muted transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-8">
            {steps.map((step, idx) => (
              <div key={idx} className="flex gap-6 group">
                <div className="flex flex-col items-center shrink-0">
                  <div className={`w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/5 group-hover:bg-primary group-hover:text-white transition-all duration-300`}>
                    <step.icon size={22} />
                  </div>
                  {idx !== steps.length - 1 && <div className="w-px h-10 bg-border-color my-2" />}
                </div>
                <div className="pt-1">
                  <h4 className="text-base font-black text-main mb-1 flex items-center gap-2">
                    <span className="text-[10px] text-primary font-black uppercase tracking-widest">Langkah {idx + 1}</span>
                    {step.title}
                  </h4>
                  <p className="text-sm text-muted leading-relaxed font-medium">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 btn-primary text-xs uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-3 group"
          >
            Saya Mengerti, Lanjutkan <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>
    </div>
  )
}
