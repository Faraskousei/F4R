import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Pengajuan from './pages/Pengajuan'
import Log from './pages/Log'
import Approval from './pages/Approval'
import Login from './pages/Login'
import Generator from './pages/Generator'
import BulkSmtp from './pages/BulkSmtp'
import ProfileSettings from './pages/ProfileSettings'
import useSuratStore from './store/suratStore'
import { cn } from './utils/cn'
import SoftAurora from './components/Backgrounds/SoftAurora/SoftAurora'

const pageVariants = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -15 },
}

const snappyTransition = { 
  duration: 0.3, 
  ease: "easeOut" 
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const { reduceAnimation, importHistoricalData, user, darkMode } = useSuratStore()

  useEffect(() => {
    // Setiap login berhasil, selalu arahkan ke dashboard
    if (user) {
      setActivePage('dashboard')
    }
  }, [user])

  useEffect(() => {
    importHistoricalData()
  }, [importHistoricalData])

  if (!user) {
    return (
      <div className={cn("relative min-h-screen flex items-center justify-center p-6 overflow-hidden", darkMode && "dark")}>
        {/* Layer 1: Base Solid */}
        <div className="fixed inset-0 bg-bg-main -z-40" />
        {/* Layer 2: Mesh Gradient */}
        <div className="fixed inset-0 mesh-gradient -z-30 opacity-100" />
        {/* Layer 3: Dot Grid */}
        <div className="fixed inset-0 dot-grid -z-20 opacity-100" />
        {/* Layer 4: Noise Texture */}
        <div className="fixed inset-0 noise-layer -z-10 opacity-[0.2]" />
        
        <div className="relative z-10 w-full max-w-md">
          <Toaster position="top-center" />
          <Login />
        </div>
      </div>
    )
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard key="dashboard" setActivePage={setActivePage} />
      case 'pengajuan': return <Pengajuan key="pengajuan" setActivePage={setActivePage} />
      case 'log':       return <Log key="log" />
      case 'approval':  return <Approval key="approval" />
      case 'gen-kwitansi':
      case 'gen-dop':
      case 'gen-surat-tugas':
      case 'gen-sppd':
      case 'gen-bulk':
        return <Generator key="generator" activeTab={activePage} />
      case 'bulk-smtp': 
        return <BulkSmtp key="bulk-smtp" setActivePage={setActivePage} />
      case 'profile':
        return <ProfileSettings key="profile" />
      default:          
        return <Dashboard key="dashboard" setActivePage={setActivePage} />
    }
  }

  return (
    <div className={cn("relative min-h-screen flex flex-col selection:bg-primary/20", darkMode && "dark")}>
      {/* Layer 1: Base Solid */}
      <div className="fixed inset-0 bg-bg-main -z-40" />
      {/* Layer 2: Mesh Gradient */}
      <div className="fixed inset-0 mesh-gradient -z-30 opacity-100" />
      {/* Layer 3: Dot Grid */}
      <div className="fixed inset-0 dot-grid -z-20 opacity-100" />
      {/* Layer 4: Noise Texture */}
      <div className="fixed inset-0 noise-layer -z-10 opacity-[0.1]" />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: darkMode ? '#1e293b' : '#ffffff',
            color: darkMode ? '#f1f5f9' : '#0f172a',
            border: '1px solid var(--border-color)',
            borderRadius: '1rem',
            fontSize: '13px',
            fontWeight: '600',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
          }
        }}
      />
      
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      
      <main className="max-w-5xl mx-auto px-6 py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={reduceAnimation ? { duration: 0 } : snappyTransition}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-8 border-t border-border-color/50 mt-auto text-center md:text-left">
         <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-bold text-muted/60 uppercase tracking-widest">&copy; 2026 E-SURAT SMART ADMIN SYSTEM</p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Server Status: <span className="text-main/80">Optimal</span></p>
              </div>
            </div>
         </div>
      </footer>
    </div>
  )
}
