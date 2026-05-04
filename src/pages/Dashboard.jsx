import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  Clock,
  ShieldCheck,
  ChevronRight,
  Inbox,
  ArrowUpRight,
  LifeBuoy,
  ArrowRight,
  Calendar,
  Layers,
  Sparkles,
  TrendingUp
} from 'lucide-react'
import useSuratStore from '../store/suratStore'
import StatCard from '../components/StatCard'
import DetailModal from '../components/DetailModal'
import GuideModal from '../components/GuideModal'
import { SEKSI_LIST } from '../utils/constants'
import { cn } from '../utils/cn'

function Dashboard({ setActivePage }) {
  const { daftarSurat, user, accSurat, tolakSurat } = useSuratStore()
  const [selectedSurat, setSelectedSurat] = useState(null)
  const [showGuide, setShowGuide] = useState(false)

  // Stats logic
  const stats = useMemo(() => {
    const total = daftarSurat.length
    const approved = daftarSurat.filter(s => s.status === 'approved').length
    const pending = daftarSurat.filter(s => s.status === 'pending').length

    const lastNumSurat = [...daftarSurat]
      .filter(s => s.status === 'approved')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]?.nomorSurat || '000'

    const thisMonth = daftarSurat.filter(s => {
      const d = new Date(s.createdAt)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    }).length

    return { total, approved, pending, lastNumSurat, thisMonth }
  }, [daftarSurat])

  // Chart data
  const chartData = useMemo(() => {
    return SEKSI_LIST.map(seksi => {
      const count = daftarSurat.filter(s => s.seksi === seksi.value).length
      return { name: seksi.label, count, color: seksi.color }
    }).filter(d => d.count > 0)
  }, [daftarSurat])

  const recentLetters = [...daftarSurat].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-main tracking-tight">Selamat Datang, <span className="text-primary">{user?.name}</span></h1>
          <p className="text-muted text-sm font-medium mt-1">Pantau performa dan pengajuan sistem E-Surat hari ini.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActivePage('pengajuan')}
            className="btn-primary flex items-center gap-2 text-xs"
          >
            <FileText size={16} /> Buat Pengajuan
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Surat" value={stats.total} icon={FileText} color="primary" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} color="amber" />
        <StatCard label="Bulan Ini" value={stats.thisMonth} icon={TrendingUp} color="emerald" />
        <StatCard label="Nomor Terakhir" value={stats.lastNumSurat} icon={ShieldCheck} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Stats & Guide */}
        <div className="lg:col-span-8 space-y-8">
          {/* Main Chart Card */}
          <div className="card-base p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-sm font-bold text-main uppercase tracking-wider">Distribusi Surat</h3>
                <p className="text-xs text-muted font-medium mt-1">Berdasarkan Seksi / Bidang Pengajuan</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
              {chartData.map((d) => (
                <div key={d.name} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-muted">{d.name}</span>
                    <span className="text-main">{Math.round((d.count / (stats.total || 1)) * 100)}%</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(d.count / (stats.total || 1)) * 100}%` }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Guide Banner */}
          <div className="p-8 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles size={24} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-main tracking-tight">Butuh panduan cepat?</h3>
                <p className="text-xs text-muted font-medium mt-1">Kami menyediakan panduan interaktif untuk membantu Anda menggunakan sistem ini.</p>
              </div>
            </div>
            <button
              onClick={() => setShowGuide(true)}
              className="px-6 py-2 bg-primary text-white rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all active:scale-95"
            >
              Mulai Panduan
            </button>
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="lg:col-span-4">
          <div className="card-base p-8 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-primary" />
                <h2 className="text-xs font-bold text-muted uppercase tracking-wider">Aktivitas Terakhir</h2>
              </div>
              <button
                onClick={() => setActivePage('log')}
                className="text-[10px] font-bold text-primary uppercase tracking-wider hover:underline flex items-center gap-1"
              >
                Lihat Semua <ArrowRight size={12} />
              </button>
            </div>

            <div className="space-y-1">
              {daftarSurat.slice(0, 5).map(s => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div
                    onClick={() => setSelectedSurat(s)}
                    className="group p-4 rounded-xl border border-transparent hover:border-border-color hover:bg-bg-muted/50 transition-all cursor-pointer flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-lg bg-bg-muted text-muted flex items-center justify-center shrink-0 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-main truncate group-hover:text-primary transition-colors">{s.nomorSurat || 'Draft Nomor'}</h4>
                      <p className="text-[10px] text-muted truncate mt-0.5">{s.perihal}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-bold text-main uppercase tracking-wider">
                        {s.status}
                      </div>
                      <div className="text-[9px] text-muted font-medium mt-0.5">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedSurat && (
          <DetailModal
            surat={selectedSurat}
            onClose={() => setSelectedSurat(null)}
            isAdmin={user?.role === 'ADMIN'}
            onApprove={accSurat}
            onReject={tolakSurat}
          />
        )}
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

export default React.memo(Dashboard)
