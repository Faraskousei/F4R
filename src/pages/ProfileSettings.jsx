import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Shield, 
  Settings, 
  Camera, 
  Mail, 
  Briefcase, 
  CreditCard,
  Lock,
  Eye,
  EyeOff,
  Bell,
  Palette,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ChevronRight
} from 'lucide-react'
import useSuratStore from '../store/suratStore'
import { FormCard, FormSection, FieldWrapper, Input, Select, Button } from '../components/FormComponents'
import { cn } from '../utils/cn'
import toast from 'react-hot-toast'

const AVATARS = [
  { id: 'cat', url: '/avatars/cat.png', label: 'Cute Cat' },
  { id: 'panda', url: '/avatars/panda.png', label: 'Panda' },
  { id: 'fox', url: '/avatars/fox.png', label: 'Fox' },
  { id: 'strawberry', url: '/avatars/strawberry.png', label: 'Strawberry' },
  { id: 'avocado', url: '/avatars/avocado.png', label: 'Avocado' },
  { id: 'peach', url: '/avatars/peach.png', label: 'Peach' },
]

export default function ProfileSettings() {
  const { user, updateProfile, changePassword, logout } = useSuratStore()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [isChoosingAvatar, setIsChoosingAvatar] = useState(false)

  // Profile Form State
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bidang: user?.bidang || '',
    seksi: user?.seksi || '',
    nip: user?.nip || '-',
    jabatan: user?.jabatan || 'Anggota Tim',
    avatar: user?.avatar || ''
  })

  // Password Form State
  const [passData, setPassData] = useState({
    old: '',
    new: '',
    confirm: ''
  })

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    
    const res = updateProfile(user.username, profileData)
    if (res.success) {
      toast.success('Profil berhasil diperbarui')
    } else {
      toast.error(res.error || 'Gagal memperbarui profil')
    }
    setLoading(false)
  }

  const handleChangePass = async (e) => {
    e.preventDefault()
    if (passData.new !== passData.confirm) {
      toast.error('Konfirmasi password tidak cocok')
      return
    }
    
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    
    const res = changePassword(user.username, passData.old, passData.new)
    if (res.success) {
      toast.success('Password berhasil diubah')
      setPassData({ old: '', new: '', confirm: '' })
    } else {
      toast.error(res.error || 'Gagal mengubah password')
    }
    setLoading(false)
  }

  const tabs = [
    { id: 'profile', label: 'Akun Saya', icon: User },
    { id: 'security', label: 'Keamanan', icon: Shield },
    { id: 'prefs', label: 'Preferensi', icon: Settings },
  ]

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Tabs */}
        <div className="lg:w-64 shrink-0">
          <div className="card-base p-2 space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                  activeTab === tab.id 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "text-muted hover:bg-bg-muted hover:text-main"
                )}
              >
                <tab.icon size={18} />
                <span>{tab.label}</span>
              </button>
            ))}
            <div className="h-px bg-border-color my-2 mx-2" />
            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
            >
              <LogOut size={18} />
              <span>Keluar Sistem</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <FormCard>
                  <div className="p-8 md:p-10 border-b border-border-color">
                    <div className="flex flex-col md:flex-row items-center gap-8">
                      <div className="relative group">
                        <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center text-primary overflow-hidden border-4 border-bg-card shadow-xl transition-all group-hover:scale-[1.02]">
                          {profileData.avatar ? (
                            <img src={profileData.avatar} className="w-full h-full object-cover" />
                          ) : (
                            <User size={40} />
                          )}
                        </div>
                        <button 
                          onClick={() => setIsChoosingAvatar(true)}
                          className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-lg hover:scale-110 transition-all z-10"
                        >
                          <Camera size={16} />
                        </button>
                      </div>
                      <div className="text-center md:text-left">
                        <h2 className="text-2xl font-bold text-main tracking-tight">{user?.name}</h2>
                        <p className="text-muted text-sm font-medium mt-1">{user?.role} &bull; {user?.bidang}</p>
                        <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
                          <span className="px-3 py-1 bg-bg-muted text-muted text-[10px] font-bold uppercase tracking-wider rounded-lg border border-border-color">
                            Active Session
                          </span>
                          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-emerald-500/20">
                            Verified Account
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isChoosingAvatar && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-8 md:p-10 bg-bg-muted/30 border-b border-border-color overflow-hidden"
                      >
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h3 className="text-xs font-black text-main uppercase tracking-widest">Pilih Avatar 3D</h3>
                            <p className="text-[10px] text-muted font-medium mt-0.5">Personalisasi akun Anda dengan karakter lucu.</p>
                          </div>
                          <button 
                            onClick={() => setIsChoosingAvatar(false)}
                            className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:underline"
                          >
                            Tutup
                          </button>
                        </div>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                          {AVATARS.map((avatar) => (
                            <button
                              key={avatar.id}
                              onClick={() => {
                                setProfileData({ ...profileData, avatar: avatar.url })
                                setIsChoosingAvatar(false)
                              }}
                              className={cn(
                                "aspect-square rounded-2xl border-2 transition-all p-1 group relative",
                                profileData.avatar === avatar.url 
                                  ? "border-primary bg-primary/5 shadow-lg" 
                                  : "border-transparent hover:border-border-color hover:bg-white dark:hover:bg-slate-800"
                              )}
                            >
                              <img src={avatar.url} className="w-full h-full object-cover rounded-xl shadow-sm group-hover:scale-110 transition-all duration-300" />
                              {profileData.avatar === avatar.url && (
                                <div className="absolute -top-1 -right-1 bg-primary text-white rounded-full p-0.5 shadow-md">
                                  <CheckCircle2 size={12} />
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleUpdateProfile} className="p-8 md:p-10 space-y-8">
                    <FormSection title="Informasi Personal" description="Data dasar akun Anda">
                      <FieldWrapper label="Nama Lengkap" icon={User} required>
                        <Input 
                          value={profileData.name} 
                          onChange={e => setProfileData({...profileData, name: e.target.value})}
                        />
                      </FieldWrapper>
                      <FieldWrapper label="Email Address" icon={Mail} required>
                        <Input 
                          type="email"
                          value={profileData.email} 
                          onChange={e => setProfileData({...profileData, email: e.target.value})}
                        />
                      </FieldWrapper>
                    </FormSection>

                    <div className="h-px bg-border-color" />

                    <FormSection title="Data Kepegawaian" description="Informasi instansi dan jabatan">
                      <FieldWrapper label="NIP / Nomor Identitas" icon={CreditCard}>
                        <Input 
                          value={profileData.nip} 
                          onChange={e => setProfileData({...profileData, nip: e.target.value})}
                        />
                      </FieldWrapper>
                      <FieldWrapper label="Jabatan" icon={Briefcase}>
                        <Input 
                          value={profileData.jabatan} 
                          onChange={e => setProfileData({...profileData, jabatan: e.target.value})}
                        />
                      </FieldWrapper>
                      <FieldWrapper label="Seksi" fullWidth>
                        <Input 
                          value={profileData.seksi} 
                          onChange={e => setProfileData({...profileData, seksi: e.target.value})}
                        />
                      </FieldWrapper>
                    </FormSection>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" loading={loading} className="w-full md:w-auto px-8">
                        Simpan Perubahan
                      </Button>
                    </div>
                  </form>
                </FormCard>
              </motion.div>
            )}

            {activeTab === 'security' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <FormCard>
                  <div className="p-8 md:p-10 border-b border-border-color">
                    <h2 className="text-xl font-bold text-main tracking-tight flex items-center gap-3">
                      <Shield className="text-primary" size={24} />
                      Keamanan & Akses
                    </h2>
                    <p className="text-muted text-sm font-medium mt-1">Kelola bagaimana Anda mengakses akun dan lindungi data Anda.</p>
                  </div>

                  <form onSubmit={handleChangePass} className="p-8 md:p-10 space-y-8">
                    <FormSection title="Ubah Password" description="Gunakan minimal 8 karakter dengan kombinasi angka dan simbol.">
                      <FieldWrapper label="Password Saat Ini" icon={Lock} fullWidth>
                        <div className="relative">
                          <Input 
                            type={showPass ? 'text' : 'password'}
                            value={passData.old} 
                            onChange={e => setPassData({...passData, old: e.target.value})}
                            placeholder="Masukkan password lama"
                          />
                          <button 
                            type="button"
                            onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-main"
                          >
                            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </FieldWrapper>
                      <FieldWrapper label="Password Baru">
                        <Input 
                          type="password"
                          value={passData.new} 
                          onChange={e => setPassData({...passData, new: e.target.value})}
                          placeholder="Password baru"
                        />
                      </FieldWrapper>
                      <FieldWrapper label="Konfirmasi Password Baru">
                        <Input 
                          type="password"
                          value={passData.confirm} 
                          onChange={e => setPassData({...passData, confirm: e.target.value})}
                          placeholder="Ulangi password baru"
                        />
                      </FieldWrapper>
                    </FormSection>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" loading={loading} className="w-full md:w-auto px-8">
                        Perbarui Password
                      </Button>
                    </div>
                  </form>

                  <div className="px-8 md:px-10 pb-10 space-y-6">
                    <div className="h-px bg-border-color" />
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-main flex items-center gap-2">
                          Two-Factor Authentication (2FA)
                          <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-muted px-1.5 py-0.5 rounded border border-border-color uppercase tracking-widest">Coming Soon</span>
                        </p>
                        <p className="text-[11px] text-muted font-medium mt-1">Tambahkan lapisan keamanan ekstra pada akun Anda.</p>
                      </div>
                      <Button variant="outline" disabled className="w-full md:w-auto opacity-50 cursor-not-allowed">Aktifkan 2FA</Button>
                    </div>

                    <div className="h-px bg-border-color" />

                    <div>
                      <p className="text-sm font-bold text-main">Sesi Aktif & Riwayat Login</p>
                      <p className="text-[11px] text-muted font-medium mt-1 mb-4">Daftar perangkat yang baru saja mengakses akun ini.</p>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-bg-muted/30 rounded-xl border border-border-color/50">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                              <CheckCircle2 size={16} />
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-main">Chrome on Windows (Sesi Saat Ini)</p>
                              <p className="text-[9px] text-muted">Jakarta, Indonesia • 10.20.30.40</p>
                            </div>
                          </div>
                          <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Aktif</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </FormCard>
              </motion.div>
            )}

            {activeTab === 'prefs' && (
              <motion.div
                key="prefs"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <FormCard>
                  <div className="p-8 md:p-10 border-b border-border-color">
                    <h2 className="text-xl font-bold text-main tracking-tight flex items-center gap-3">
                      <Palette className="text-primary" size={24} />
                      Preferensi Sistem
                    </h2>
                    <p className="text-muted text-sm font-medium mt-1">Sesuaikan bagaimana aplikasi terlihat dan berperilaku.</p>
                  </div>

                  <div className="p-8 md:p-10 space-y-8">
                    <div className="flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Bell size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-main">Notifikasi Email</p>
                          <p className="text-[11px] text-muted font-medium mt-0.5">Dapatkan pemberitahuan via email untuk setiap aktivitas.</p>
                        </div>
                      </div>
                      <button className="w-11 h-6 bg-primary rounded-full relative p-1 transition-colors">
                        <div className="w-4 h-4 bg-white rounded-full absolute right-1 shadow-sm" />
                      </button>
                    </div>

                    <div className="h-px bg-border-color" />

                    <div className="flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Palette size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-main">Efek Animasi</p>
                          <p className="text-[11px] text-muted font-medium mt-0.5">Gunakan transisi halus antar halaman.</p>
                        </div>
                      </div>
                      <button className="w-11 h-6 bg-primary rounded-full relative p-1 transition-colors">
                        <div className="w-4 h-4 bg-white rounded-full absolute right-1 shadow-sm" />
                      </button>
                    </div>

                    <div className="h-px bg-border-color" />

                    <div className="flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Palette size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-main">Tampilkan Panduan Pengguna</p>
                          <p className="text-[11px] text-muted font-medium mt-0.5">Tampilkan tombol bantuan cepat di setiap halaman.</p>
                        </div>
                      </div>
                      <button className="w-11 h-6 bg-slate-200 dark:bg-slate-700 rounded-full relative p-1 transition-colors">
                        <div className="w-4 h-4 bg-white rounded-full absolute left-1 shadow-sm" />
                      </button>
                    </div>

                    <div className="p-5 bg-bg-muted/50 rounded-2xl border border-border-color flex gap-4 mt-8">
                      <AlertCircle className="text-primary shrink-0" size={18} />
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-main uppercase tracking-wider">Info Penyimpanan</p>
                        <p className="text-[11px] text-muted leading-relaxed font-medium">
                          Preferensi ini disimpan di penyimpanan lokal browser Anda. Jika Anda membersihkan data browser, pengaturan akan kembali ke default.
                        </p>
                      </div>
                    </div>
                  </div>
                </FormCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
