import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  CheckCircle,
  ClipboardList,
  ChevronDown,
  Zap,
  FileArchive,
  Receipt,
  FileText,
  ScrollText,
  Truck,
  Layers,
  Send,
  Plus,
  LogOut,
  User as UserIcon,
  ChevronRight,
  Sparkles
} from 'lucide-react'
import { cn } from '../utils/cn'
import useSuratStore from '../store/suratStore'

const generatorChildren = [
  { id: 'gen-kwitansi', label: 'Kwitansi', icon: Receipt },
  { id: 'gen-dop', label: 'DOP', icon: FileText },
  { id: 'gen-surat-tugas', label: 'Surat Tugas', icon: ScrollText },
  { id: 'gen-sppd', label: 'SPPD', icon: Truck, soon: true },
  { id: 'gen-bulk', label: 'Bulk Generate', icon: Layers },
]

function Sidebar({ activePage, setActivePage, isCollapsed, setIsCollapsed }) {
  const { user, reduceAnimation, logout } = useSuratStore()
  const [genOpen, setGenOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)


  const isGenActive = activePage.startsWith('gen-')

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pengajuan', label: 'Pengajuan', icon: Plus },
    { id: 'approval', label: 'Persetujuan', icon: CheckCircle, badge: '!' },
  ]

  const bottomItems = [
    { id: 'bulk-smtp', label: 'Email Blast CFD', icon: Send },
    { id: 'log', label: 'Log Aktivitas', icon: ClipboardList, adminOnly: true },
  ]

  const handleGenClick = () => {
    if (isCollapsed) {
      setActivePage('gen-kwitansi')
      setGenOpen(true)
    } else {
      setGenOpen(!genOpen)
    }
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const t = toast.loading('Memutuskan sesi...')
    
    // Simulate DB session cleanup
    await new Promise(r => setTimeout(r, 1200))
    
    toast.dismiss(t)
    logout()
    toast.success('Sesi berakhir aman')
    setIsLoggingOut(false)
  }


  const renderMenuItem = (item) => {
    if (item.adminOnly && user?.role !== 'ADMIN') return null
    const isActive = activePage === item.id
    
    return (
      <button
        key={item.id}
        onClick={() => setActivePage(item.id)}
        className={cn(
          "w-full flex items-center px-4 py-3 rounded-xl transition-all duration-300 group relative mb-1",
          isActive
            ? "bg-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.05)]"
            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
        )}
      >
        {/* Active Indicator */}
        {isActive && (
          <motion.div
            layoutId="active-pill"
            className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}

        <item.icon size={18} className={cn(
          "shrink-0 transition-all duration-300", 
          isActive ? "text-blue-400 scale-110" : "text-slate-500 group-hover:text-slate-300"
        )} />
        
        {!isCollapsed && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="ml-3 font-bold text-[13px] tracking-tight"
          >
            {item.label}
          </motion.span>
        )}

        {item.badge && !isCollapsed && (
          <span className="ml-auto bg-blue-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-lg shadow-blue-600/20">
            {item.badge}
          </span>
        )}

        {isCollapsed && (
          <div className="absolute left-full ml-4 px-3 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-[100] whitespace-nowrap shadow-xl border border-white/10">
            {item.label}
          </div>
        )}
      </button>
    )
  }

  return (
    <motion.aside
      initial={false}
      animate={{ 
        width: isCollapsed ? 80 : 260,
        x: 0
      }}
      className={cn(
        "fixed left-4 top-4 bottom-4 z-50 flex flex-col overflow-hidden glass-premium",
        "rounded-[2.5rem]"
      )}
      transition={reduceAnimation ? { duration: 0 } : { duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 via-transparent to-purple-600/10 pointer-events-none" />

      {/* Header / User Profile */}
      <div className={cn("p-6 flex flex-col transition-all duration-500", isCollapsed ? "items-center" : "items-start")}>
        <div className="flex items-center gap-3 w-full">
          <div className="relative shrink-0">
             <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-blue-600/20 border border-white/20">
                <UserIcon size={20} className="text-white" />
             </div>
             <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-950 rounded-full" />
          </div>
          
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 min-w-0"
            >
              <h3 className="text-[13px] font-black text-white truncate leading-tight tracking-tight">
                {user?.name || 'Admin User'}
              </h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                {user?.role || 'Administrator'}
              </p>
            </motion.div>
          )}
        </div>

        {!isCollapsed && (
          <div className="mt-4 px-3 py-1 bg-white/5 rounded-full border border-white/5 flex items-center gap-2">
            <Sparkles size={10} className="text-amber-400" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.1em]">Online & Ready</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-6 overflow-y-auto custom-scrollbar relative z-10 py-4">
        {/* Main Section */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-4 mb-3">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.25em]">Menu Utama</span>
            </div>
          )}
          {menuItems.map(renderMenuItem)}
        </div>

        {/* Documents Section */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-4 mb-3">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.25em]">Dokumen</span>
            </div>
          )}
          
          <div className="relative">
            <button
              onClick={handleGenClick}
              className={cn(
                "w-full flex items-center px-4 py-3 rounded-xl transition-all duration-300 group relative mb-1",
                isGenActive
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              )}
            >
              {isGenActive && !isCollapsed && (
                <div className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
              )}
              
              <FileArchive size={18} className={cn(
                "shrink-0 transition-all duration-300", 
                isGenActive ? "text-blue-400 scale-110" : "text-slate-500 group-hover:text-slate-300"
              )} />
              
              {!isCollapsed && (
                <>
                  <span className="ml-3 font-bold text-[13px] tracking-tight">Doc Generator</span>
                  <ChevronRight
                    size={14}
                    className={cn(
                      "ml-auto transition-transform duration-300",
                      genOpen ? "rotate-90" : "",
                      "text-slate-600"
                    )}
                  />
                </>
              )}

              {isCollapsed && (
                <div className="absolute left-full ml-4 px-3 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-[100] whitespace-nowrap shadow-xl border border-white/10">
                  Doc Generator
                </div>
              )}
            </button>

            <AnimatePresence>
              {genOpen && !isCollapsed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-white/5 rounded-xl mt-1 mx-1"
                >
                  <div className="p-1 space-y-1">
                    {generatorChildren.map((child) => {
                      const isChildActive = activePage === child.id
                      return (
                        <button
                          key={child.id}
                          onClick={() => setActivePage(child.id)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[11px] font-bold tracking-tight transition-all duration-200",
                            isChildActive
                              ? "text-white bg-white/10"
                              : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                          )}
                        >
                          <child.icon size={12} className={isChildActive ? "text-blue-400" : "text-slate-600"} />
                          <span>{child.label}</span>
                          {child.soon && (
                            <span className="ml-auto text-[8px] font-black bg-white/5 text-slate-600 px-1.5 py-0.5 rounded-md">
                              SOON
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Features Section */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-4 mb-3">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.25em]">Lainnya</span>
            </div>
          )}
          {bottomItems.map(renderMenuItem)}
        </div>
      </nav>

      {/* Footer / Action Section */}
      <div className="p-4 mt-auto border-t border-white/5 bg-white/[0.02]">
        {!isCollapsed ? (
          <div className="space-y-3">
            <button 
              onClick={() => setActivePage('pengajuan')}
              className="w-full flex items-center justify-center gap-3 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Plus size={18} />
              Buat Dokumen
            </button>
            <button 
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 rounded-xl transition-all disabled:opacity-50"
            >
              <LogOut size={16} className={isLoggingOut ? "animate-spin" : ""} />
              <span className="text-xs font-bold">{isLoggingOut ? "Closing Session..." : "Logout System"}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <button 
              onClick={() => setActivePage('pengajuan')}
              className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30 hover:scale-110 transition-all"
            >
              <Plus size={20} />
            </button>
            <button 
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="p-3 text-slate-600 hover:text-rose-400 transition-colors disabled:opacity-50"
            >
              <LogOut size={20} className={isLoggingOut ? "animate-spin" : ""} />
            </button>
          </div>
        )}

      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute bottom-24 -right-2 w-4 h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full flex items-center justify-center backdrop-blur-xl transition-all z-[60]"
      >
        <div className="w-1 h-4 bg-white/20 rounded-full" />
      </button>
    </motion.aside>
  )
}

export default React.memo(Sidebar)
