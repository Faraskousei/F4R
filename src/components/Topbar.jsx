import { Search, Bell, User, Command, Menu, LogOut, KeyRound, UserCog, Zap, ZapOff, Settings } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import useSuratStore from '../store/suratStore'
import NotificationDropdown from './NotificationDropdown'
import ChangePasswordModal from './ChangePasswordModal'
import EditProfileModal from './EditProfileModal'
import { cn } from '../utils/cn'

function Topbar({ isCollapsed, setIsCollapsed }) {
  const { user, logout, notifications, reduceAnimation, toggleReduceAnimation } = useSuratStore()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const profileRef = useRef(null)

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const notifCount = (notifications || []).length

  return (
    <motion.header 
      animate={{ 
        left: isCollapsed ? 100 : 280,
        right: 16,
        top: 16
      }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="h-16 fixed z-40 flex items-center px-6 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl" 
    >
      {/* Sidebar Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:text-blue-400 hover:bg-white/10 transition-all mr-6 border border-white/5 shadow-sm"
      >
        <Menu size={18} />
      </button>

      {/* Search Bar */}
      <div className="relative group hidden md:block max-w-sm w-full">
        <Search className={cn("absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300", isSearchFocused ? 'text-blue-500' : 'text-slate-500')} size={14} />
        <input
          type="text"
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholder="Quick search..."
          className="w-full h-10 bg-white/[0.03] border border-white/5 rounded-xl pl-10 pr-12 text-[11px] font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/30 transition-all placeholder:text-slate-700 text-slate-300"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1">
          <Command size={8} className="text-slate-500" />
          <span className="text-[8px] font-black text-slate-500 uppercase">K</span>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4 ml-auto">
        {/* Quick Actions / Performance */}
        <button 
          onClick={toggleReduceAnimation}
          title={reduceAnimation ? "Matikan Mode Performa" : "Aktifkan Mode Performa"}
          className={cn(
            "hidden lg:flex w-9 h-9 items-center justify-center rounded-xl transition-all border shadow-sm",
            reduceAnimation 
              ? "bg-amber-500/10 border-amber-500/20 text-amber-500" 
              : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10"
          )}
        >
          {reduceAnimation ? <ZapOff size={16} /> : <Zap size={16} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
            className={cn(
              "w-9 h-9 flex items-center justify-center rounded-xl transition-all border shadow-sm relative",
              showNotifications 
                ? "bg-blue-600 text-white border-blue-500 shadow-blue-500/20" 
                : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10 hover:text-slate-300"
            )}
          >
            <Bell size={16} />
            {notifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-500 text-white text-[7px] font-black flex items-center justify-center rounded-full border-2 border-slate-900 shadow-sm animate-bounce">
                {notifCount}
              </span>
            )}
          </button>
          
          <AnimatePresence>
            {showNotifications && (
              <NotificationDropdown onClose={() => setShowNotifications(false)} />
            )}
          </AnimatePresence>
        </div>

        {/* User Profile */}
        <div className="relative h-9 border-l border-white/5 pl-4" ref={profileRef}>
          <button
            className="flex items-center gap-3 h-full group"
            onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs font-black text-slate-300 leading-none mb-0.5 group-hover:text-blue-400 transition-colors">{user?.name}</p>
              <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest leading-none">{user?.role}</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-500 shadow-sm overflow-hidden group-hover:ring-4 group-hover:ring-blue-500/10 transition-all">
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={16} />
              )}
            </div>
          </button>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                className="absolute top-12 right-0 w-60 bg-slate-900/90 backdrop-blur-2xl p-2 z-50 rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
              >
                {/* User Info Header */}
                <div className="px-3 py-3 bg-white/5 rounded-xl mb-1 border border-white/5">
                  <p className="text-[11px] font-black text-slate-200 truncate">{user?.name}</p>
                  <p className="text-[9px] font-medium text-slate-500 mt-0.5 truncate">{user?.email || user?.username}</p>
                </div>

                {/* Menu Items */}
                <div className="space-y-0.5">
                  <button
                    onClick={() => { setShowProfile(false); setShowEditProfile(true); }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[11px] font-bold text-slate-400 hover:bg-white/5 hover:text-blue-400 transition-all group"
                  >
                    <UserCog size={14} className="text-slate-500 group-hover:text-blue-500" />
                    Profil Saya
                  </button>
                  <button
                    onClick={() => { setShowProfile(false); setShowChangePassword(true); }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[11px] font-bold text-slate-400 hover:bg-white/5 hover:text-blue-400 transition-all group"
                  >
                    <KeyRound size={14} className="text-slate-500 group-hover:text-blue-500" />
                    Keamanan
                  </button>
                  
                  <div className="h-px bg-white/5 my-1.5 mx-2" />

                  <button
                    onClick={() => { setShowProfile(false); logout(); }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[11px] font-black text-rose-500 hover:bg-rose-500/10 transition-all group"
                  >
                    <LogOut size={14} className="text-rose-400" />
                    Keluar Sistem
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modals */}
      {createPortal(
        <>
          <AnimatePresence>
            {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}
          </AnimatePresence>
          <AnimatePresence>
            {showEditProfile && <EditProfileModal onClose={() => setShowEditProfile(false)} />}
          </AnimatePresence>
        </>,
        document.body
      )}
    </motion.header>
  )
}

export default React.memo(Topbar)
