import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FilePlus,
  CheckSquare,
  FileText,
  ChevronDown,
  Search,
  Bell,
  User,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Mail,
  Activity,
  MoreHorizontal
} from 'lucide-react';
import useSuratStore from '../store/suratStore';
import { cn } from '../utils/cn';

const NavItem = ({ label, icon: Icon, active, onClick, dropdownItems }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (dropdownItems) {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all",
            active ? "text-primary" : "text-muted hover:bg-bg-muted hover:text-main"
          )}
        >
          {Icon && <Icon size={18} />}
          <span>{label}</span>
          <ChevronDown size={14} className={cn("transition-transform", isOpen && "rotate-180")} />
        </button>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 mt-1 w-48 bg-bg-card border border-border-color rounded-xl shadow-xl z-50 overflow-hidden"
            >
              {dropdownItems.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onClick(item.value);
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-muted hover:bg-bg-muted hover:text-primary transition-all text-left"
                >
                  {item.icon && <item.icon size={16} />}
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <button
      onClick={() => onClick()}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all relative",
        active ? "text-primary bg-primary/5" : "text-muted hover:bg-bg-muted hover:text-main"
      )}
    >
      {Icon && <Icon size={18} />}
      <span>{label}</span>
      {active && (
        <motion.div
          layoutId="activeNav"
          className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-primary rounded-full"
        />
      )}
    </button>
  );
};

export default function Navbar({ activePage, setActivePage }) {
  const { user, logout, darkMode, toggleDarkMode, notifications } = useSuratStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const docItems = [
    { label: 'Kwitansi', value: 'gen-kwitansi', icon: FileText },
    { label: 'DOP', value: 'gen-dop', icon: FileText },
    { label: 'Surat Tugas', value: 'gen-surat-tugas', icon: FileText },
    { label: 'SPPD', value: 'gen-sppd', icon: FileText },
    { label: 'Bulk', value: 'gen-bulk', icon: FileText },
  ];

  const otherItems = [
    { label: 'Email Blast', value: 'bulk-smtp', icon: Mail },
    { label: 'Logs', value: 'log', icon: Activity },
  ];

  return (
    <nav className="glass-topbar sticky top-0 z-[100] h-16 px-6">
      <div className="max-w-[1600px] mx-auto h-full flex items-center justify-between">
        {/* LEFT: Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <FileText size={18} />
          </div>
          <span className="text-lg font-bold tracking-tight text-main hidden sm:block whitespace-nowrap">E-SURAT</span>
        </div>

        {/* MIDDLE: Horizontal Menu (Desktop) - Centered Absolutely */}
        <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-1">
          <NavItem
            label="Dashboard"
            icon={LayoutDashboard}
            active={activePage === 'dashboard'}
            onClick={() => setActivePage('dashboard')}
          />
          <NavItem
            label="Pengajuan"
            icon={FilePlus}
            active={activePage === 'pengajuan'}
            onClick={() => setActivePage('pengajuan')}
          />
          {user?.role === 'ADMIN' && (
            <NavItem
              label="Persetujuan"
              icon={CheckSquare}
              active={activePage === 'approval'}
              onClick={() => setActivePage('approval')}
            />
          )}
          <NavItem
            label="Dokumen"
            icon={FileText}
            active={activePage.startsWith('gen-')}
            dropdownItems={docItems}
            onClick={(val) => setActivePage(val)}
          />
          {user?.role === 'ADMIN' && (
            <NavItem
              label="Lainnya"
              icon={MoreHorizontal}
              active={activePage === 'log' || activePage === 'bulk-smtp'}
              dropdownItems={otherItems}
              onClick={(val) => setActivePage(val)}
            />
          )}
        </div>

        {/* RIGHT: Actions */}
        <div className="flex items-center gap-2">
          {/* Search (Desktop) */}
          <div className="hidden md:flex items-center bg-bg-muted rounded-lg px-3 py-1.5 border border-transparent focus-within:border-primary/30 transition-all">
            <Search size={14} className="text-muted" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-none text-xs ml-2 focus:outline-none w-24 lg:w-40 text-main placeholder:text-muted/50"
            />
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-muted hover:bg-bg-muted hover:text-main transition-all"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button className="p-2 rounded-lg text-muted hover:bg-bg-muted hover:text-main transition-all">
              <Bell size={18} />
              {notifications?.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900" />
              )}
            </button>
          </div>

          {/* User Profile */}
          <div className="relative ml-2" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 p-0.5 rounded-full hover:bg-bg-muted transition-all border border-border-color shadow-sm"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <User size={18} />
                )}
              </div>
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 5, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-2 w-60 bg-bg-card border border-border-color rounded-2xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-border-color">
                    <p className="text-[12px] font-black text-main uppercase tracking-tight">{user?.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-bold uppercase tracking-wider">{user?.role}</span>
                      <span className="text-[9px] text-muted font-bold uppercase tracking-widest">{user?.bidang}</span>
                    </div>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => { setActivePage('profile'); setProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-[11px] font-bold text-muted hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <User size={14} />
                      </div>
                      Profile Settings
                    </button>
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-[11px] font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
                    >
                      <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500">
                        <LogOut size={14} />
                      </div>
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 rounded-lg text-muted hover:bg-bg-muted hover:text-main transition-all"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 top-16 bg-white dark:bg-slate-950 z-[90] lg:hidden overflow-y-auto"
          >
            <div className="p-6 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3">Main Menu</p>
                <MobileNavItem label="Dashboard" active={activePage === 'dashboard'} onClick={() => { setActivePage('dashboard'); setMobileMenuOpen(false); }} />
                <MobileNavItem label="Pengajuan" active={activePage === 'pengajuan'} onClick={() => { setActivePage('pengajuan'); setMobileMenuOpen(false); }} />
                {user?.role === 'ADMIN' && <MobileNavItem label="Persetujuan" active={activePage === 'approval'} onClick={() => { setActivePage('approval'); setMobileMenuOpen(false); }} />}
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3">Dokumen</p>
                {docItems.map(item => (
                  <MobileNavItem key={item.value} label={item.label} active={activePage === item.value} onClick={() => { setActivePage(item.value); setMobileMenuOpen(false); }} />
                ))}
              </div>

              {user?.role === 'ADMIN' && (
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3">Sistem</p>
                  {otherItems.map(item => (
                    <MobileNavItem key={item.value} label={item.label} active={activePage === item.value} onClick={() => { setActivePage(item.value); setMobileMenuOpen(false); }} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function MobileNavItem({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all",
        active ? "bg-primary text-white" : "text-muted hover:bg-bg-muted"
      )}
    >
      {label}
    </button>
  );
}
